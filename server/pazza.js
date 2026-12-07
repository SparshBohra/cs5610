import mongoose from "mongoose";
import { usingMongo } from "./db.js";
import { getUser, usersInCourse } from "./data.js";

const DEFAULT_FOLDERS = [
  "hw1",
  "hw2",
  "hw3",
  "hw4",
  "hw5",
  "hw6",
  "project",
  "exam",
  "logistics",
  "other",
  "office_hours",
];

const folderSchema = new mongoose.Schema(
  { _id: String, course: String, name: String },
  { strict: false, versionKey: false },
);
const postSchema = new mongoose.Schema(
  {
    _id: String,
    course: String,
    type: String,
    summary: String,
    details: String,
    folders: { type: Array, default: [] },
    audience: String,
    recipients: { type: Array, default: [] },
    author: String,
    authorName: String,
    authorRole: String,
    createdAt: String,
    views: { type: Array, default: [] },
    answers: { type: Array, default: [] },
    followups: { type: Array, default: [] },
  },
  { strict: false, versionKey: false },
);

const FolderModel = mongoose.model("PazzaFolder", folderSchema);
const PostModel = mongoose.model("PazzaPost", postSchema);

let folders = [];
let posts = [];

let sequence = 0;
const newId = () => `${Date.now()}${sequence++}${Math.floor(Math.random() * 1000)}`;

export const plainText = (html) =>
  String(html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const isInstructor = (role) => role === "FACULTY" || role === "ADMIN" || role === "TA";

async function ensureFolders(courseId) {
  const existing = usingMongo()
    ? await FolderModel.find({ course: courseId }).lean()
    : folders.filter((folder) => folder.course === courseId);
  if (existing.length > 0) return existing;
  const created = DEFAULT_FOLDERS.map((name) => ({
    _id: newId(),
    course: courseId,
    name,
  }));
  if (usingMongo()) await FolderModel.insertMany(created);
  else folders = [...folders, ...created];
  return created;
}

async function readPost(id) {
  const row = usingMongo()
    ? await PostModel.findById(id).lean()
    : posts.find((post) => post._id === id);
  return row ? { ...row, _id: String(row._id) } : null;
}

async function writePost(post) {
  if (usingMongo()) {
    await PostModel.replaceOne({ _id: post._id }, post, { upsert: true });
    return post;
  }
  const index = posts.findIndex((item) => item._id === post._id);
  if (index === -1) posts = [post, ...posts];
  else posts[index] = post;
  return post;
}

function visible(post, userId, role) {
  if (post.audience !== "individuals") return true;
  if (userId && post.author === userId) return true;
  const recipients = post.recipients || [];
  if (userId && recipients.includes(userId)) return true;
  if (recipients.includes("instructors") && isInstructor(role)) return true;
  return false;
}

export async function pazzaBoard(courseId, userId, role) {
  const folderRows = await ensureFolders(courseId);
  const people = await usersInCourse(courseId);
  const rows = usingMongo()
    ? await PostModel.find({ course: courseId }).lean()
    : posts.filter((post) => post.course === courseId);
  const visiblePosts = rows
    .filter((post) => visible(post, userId, role))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return {
    folders: folderRows,
    posts: visiblePosts,
    enrolled: people.filter((person) => person.role === "STUDENT").length,
    people: people.map(({ _id, firstName, lastName, role: personRole }) => ({
      _id,
      firstName,
      lastName,
      role: personRole,
    })),
  };
}

export async function createPost(courseId, body) {
  const summary = String(body.summary ?? "").trim();
  const details = String(body.details ?? "");
  const folderIds = Array.isArray(body.folders) ? body.folders : [];
  const audience = body.audience === "individuals" ? "individuals" : "class";
  const recipients = Array.isArray(body.recipients) ? body.recipients : [];
  if (!summary || summary.length > 100) {
    return { error: "Summary is required and must be at most 100 characters." };
  }
  if (!plainText(details)) return { error: "Details are required." };
  if (folderIds.length === 0) return { error: "Select at least one folder." };
  if (audience === "individuals" && recipients.length === 0) {
    return { error: "Select at least one person." };
  }
  const author = await getUser(body.author);
  const post = {
    _id: newId(),
    course: courseId,
    type: body.type === "note" ? "note" : "question",
    summary,
    details,
    folders: folderIds,
    audience,
    recipients: audience === "individuals" ? recipients : [],
    author: author?._id || body.author || "",
    authorName: author
      ? `${author.firstName} ${author.lastName}`
      : body.authorName || "Unknown",
    authorRole: author?.role || body.authorRole || "STUDENT",
    createdAt: new Date().toISOString(),
    views: author?._id ? [author._id] : [],
    answers: [],
    followups: [],
  };
  if (usingMongo()) await PostModel.create(post);
  else posts = [post, ...posts];
  return { post };
}

export async function updatePost(id, body) {
  const post = await readPost(id);
  if (!post) return null;
  if (!canChange(post.author, body)) return { error: "Not allowed" };
  const summary = String(body.summary ?? post.summary).trim();
  const details = String(body.details ?? post.details);
  const folderIds = Array.isArray(body.folders) ? body.folders : post.folders;
  if (!summary || summary.length > 100) {
    return { error: "Summary is required and must be at most 100 characters." };
  }
  if (!plainText(details)) return { error: "Details are required." };
  if (!folderIds.length) return { error: "Select at least one folder." };
  const audience = body.audience === "individuals" ? "individuals" : "class";
  const recipients = Array.isArray(body.recipients) ? body.recipients : [];
  if (audience === "individuals" && recipients.length === 0) {
    return { error: "Select at least one person." };
  }
  const next = {
    ...post,
    type: body.type === "note" ? "note" : "question",
    summary,
    details,
    folders: folderIds,
    audience,
    recipients: audience === "individuals" ? recipients : [],
  };
  return { post: await writePost(next) };
}

export async function deletePost(id, body) {
  const post = await readPost(id);
  if (!post) return false;
  if (!canChange(post.author, body)) return false;
  if (usingMongo()) await PostModel.deleteOne({ _id: id });
  else posts = posts.filter((item) => item._id !== id);
  return true;
}

export async function viewPost(id, userId) {
  const post = await readPost(id);
  if (!post) return null;
  if (userId && !(post.views || []).includes(userId)) {
    post.views = [...(post.views || []), userId];
    return writePost(post);
  }
  return post;
}

function canChange(authorId, body) {
  if (body?.user && body.user === authorId) return true;
  return isInstructor(body?.role);
}

function entry(body) {
  return {
    _id: newId(),
    author: body.author || "",
    authorName: body.authorName || "Unknown",
    authorRole: body.authorRole || "STUDENT",
    text: String(body.text ?? ""),
    createdAt: new Date().toISOString(),
  };
}

export async function addAnswer(postId, body) {
  if (!plainText(body.text)) return { error: "Answer is required." };
  const post = await readPost(postId);
  if (!post) return null;
  if (post.type !== "question") return { error: "Notes do not have answers." };
  const answer = entry(body);
  post.answers = [...(post.answers || []), answer];
  return { post: await writePost(post) };
}

export async function updateAnswer(postId, answerId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const answer = (post.answers || []).find((item) => item._id === answerId);
  if (!answer || !canChange(answer.author, body)) return { error: "Not allowed" };
  if (!plainText(body.text)) return { error: "Answer is required." };
  answer.text = String(body.text);
  return { post: await writePost(post) };
}

export async function deleteAnswer(postId, answerId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const answer = (post.answers || []).find((item) => item._id === answerId);
  if (!answer || !canChange(answer.author, body)) return { error: "Not allowed" };
  post.answers = post.answers.filter((item) => item._id !== answerId);
  return { post: await writePost(post) };
}

export async function addFollowup(postId, body) {
  if (!String(body.text ?? "").trim()) return { error: "Discussion is required." };
  const post = await readPost(postId);
  if (!post) return null;
  const followup = { ...entry(body), text: String(body.text).trim(), resolved: false, replies: [] };
  post.followups = [...(post.followups || []), followup];
  return { post: await writePost(post) };
}

export async function updateFollowup(postId, followupId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  if (!followup) return null;
  if (body.text !== undefined) {
    if (!canChange(followup.author, body)) return { error: "Not allowed" };
    if (!String(body.text).trim()) return { error: "Discussion is required." };
    followup.text = String(body.text).trim();
  }
  if (body.resolved !== undefined) followup.resolved = Boolean(body.resolved);
  return { post: await writePost(post) };
}

export async function deleteFollowup(postId, followupId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  if (!followup || !canChange(followup.author, body)) return { error: "Not allowed" };
  post.followups = post.followups.filter((item) => item._id !== followupId);
  return { post: await writePost(post) };
}

function findReply(followup, replyId) {
  return (followup.replies || []).find((item) => item._id === replyId);
}

export async function addReply(postId, followupId, body) {
  if (!String(body.text ?? "").trim()) return { error: "Reply is required." };
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  if (!followup) return null;
  const reply = { ...entry(body), text: String(body.text).trim(), replies: [] };
  followup.replies = [...(followup.replies || []), reply];
  return { post: await writePost(post) };
}

export async function updateReply(postId, followupId, replyId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  const reply = followup && findReply(followup, replyId);
  if (!reply || !canChange(reply.author, body)) return { error: "Not allowed" };
  if (!String(body.text ?? "").trim()) return { error: "Reply is required." };
  reply.text = String(body.text).trim();
  return { post: await writePost(post) };
}

export async function deleteReply(postId, followupId, replyId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  const reply = followup && findReply(followup, replyId);
  if (!reply || !canChange(reply.author, body)) return { error: "Not allowed" };
  followup.replies = followup.replies.filter((item) => item._id !== replyId);
  return { post: await writePost(post) };
}

export async function addNestedReply(postId, followupId, replyId, body) {
  if (!String(body.text ?? "").trim()) return { error: "Reply is required." };
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  const reply = followup && findReply(followup, replyId);
  if (!reply) return null;
  const nested = { ...entry(body), text: String(body.text).trim() };
  reply.replies = [...(reply.replies || []), nested];
  return { post: await writePost(post) };
}

export async function updateNestedReply(postId, followupId, replyId, nestedId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  const reply = followup && findReply(followup, replyId);
  const nested = reply && (reply.replies || []).find((item) => item._id === nestedId);
  if (!nested || !canChange(nested.author, body)) return { error: "Not allowed" };
  if (!String(body.text ?? "").trim()) return { error: "Reply is required." };
  nested.text = String(body.text).trim();
  return { post: await writePost(post) };
}

export async function deleteNestedReply(postId, followupId, replyId, nestedId, body) {
  const post = await readPost(postId);
  if (!post) return null;
  const followup = (post.followups || []).find((item) => item._id === followupId);
  const reply = followup && findReply(followup, replyId);
  const nested = reply && (reply.replies || []).find((item) => item._id === nestedId);
  if (!nested || !canChange(nested.author, body)) return { error: "Not allowed" };
  reply.replies = reply.replies.filter((item) => item._id !== nestedId);
  return { post: await writePost(post) };
}

export async function addFolder(courseId, body) {
  if (!isInstructor(body.role)) return { error: "Only instructors can manage folders." };
  const name = String(body.name ?? "").trim();
  if (!name) return { error: "Folder name is required." };
  const existing = await ensureFolders(courseId);
  if (existing.some((folder) => folder.name.toLowerCase() === name.toLowerCase())) {
    return { error: "That folder already exists." };
  }
  const folder = { _id: newId(), course: courseId, name };
  if (usingMongo()) await FolderModel.create(folder);
  else folders = [...folders, folder];
  return { folder };
}

export async function renameFolder(id, body) {
  if (!isInstructor(body.role)) return { error: "Only instructors can manage folders." };
  const name = String(body.name ?? "").trim();
  if (!name) return { error: "Folder name is required." };
  if (usingMongo()) {
    const folder = await FolderModel.findByIdAndUpdate(id, { name }, { new: true }).lean();
    return folder ? { folder } : null;
  }
  const folder = folders.find((item) => item._id === id);
  if (!folder) return null;
  folder.name = name;
  return { folder };
}

export async function deleteFolders(ids, body) {
  if (!isInstructor(body.role)) return { error: "Only instructors can manage folders." };
  const selected = Array.isArray(ids) ? ids : [];
  if (usingMongo()) await FolderModel.deleteMany({ _id: { $in: selected } });
  else folders = folders.filter((folder) => !selected.includes(folder._id));
  return { ok: true };
}
