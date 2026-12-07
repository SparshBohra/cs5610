"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import { useCoursesStore } from "../../../store/coursesStore";
import { loadBoard, request } from "./api";
import NewPost from "./NewPost";
import PazzaBar from "./PazzaBar";
import PostDetail from "./PostDetail";
import {
  isInstructor,
  plain,
  roleLabel,
  when,
  type Board,
  type Post,
} from "./types";

function groupName(iso: string) {
  const created = new Date(iso);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const day = new Date(created);
  day.setHours(0, 0, 0, 0);
  const diff = Math.round((start.getTime() - day.getTime()) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff <= 7) return "Last Week";
  const weekday = (day.getDay() + 6) % 7;
  const monday = new Date(day);
  monday.setDate(day.getDate() - weekday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;
  return `${fmt(monday)} - ${fmt(sunday)}`;
}

export default function PazzaPage() {
  const { cid } = useParams<{ cid: string }>();
  const { currentUser, ready } = useAccountContext();
  const course = useCoursesStore((state) => state.courses.find((item) => item._id === cid));
  const [board, setBoard] = useState<Board | null>(null);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [listOpen, setListOpen] = useState(true);
  const [closedGroups, setClosedGroups] = useState<string[]>([]);
  const [screen, setScreen] = useState<"glance" | "new" | "view">("glance");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Post | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !currentUser) return;
    loadBoard(cid, currentUser._id, currentUser.role)
      .then((data) => {
        setBoard(data);
        setError("");
      })
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Could not load Pazza");
      });
  }, [ready, currentUser, cid]);

  if (!ready) return <p>Loading Pazza...</p>;
  if (!currentUser) {
    return (
      <p>
        <Link href="/account/signin" className="text-red-600">
          Sign in
        </Link>{" "}
        to use Pazza.
      </p>
    );
  }
  if (!board) return <p>{error || "Loading Pazza..."}</p>;

  const faculty = isInstructor(currentUser.role);
  const courseName = course?.name || cid;
  const userName = `${currentUser.firstName} ${currentUser.lastName}`;
  const needle = query.trim().toLowerCase();
  const posts = board.posts.filter((post) => {
    if (folderId && !(post.folders || []).includes(folderId)) return false;
    if (!needle) return true;
    return (
      post.summary.toLowerCase().includes(needle) ||
      plain(post.details).toLowerCase().includes(needle)
    );
  });
  const groups: { label: string; posts: Post[] }[] = [];
  for (const post of posts) {
    const label = groupName(post.createdAt);
    const group = groups.find((item) => item.label === label);
    if (group) group.posts.push(post);
    else groups.push({ label, posts: [post] });
  }
  const selected = board.posts.find((post) => post._id === selectedId) || null;
  const unread = board.posts.filter((post) => !(post.views || []).includes(currentUser._id)).length;
  const unanswered = board.posts.filter(
    (post) => post.type === "question" && (post.answers || []).length === 0,
  ).length;
  const answers = board.posts.flatMap((post) => post.answers || []);
  const instructorResponses = answers.filter((item) => isInstructor(item.authorRole)).length;
  const studentResponses = answers.length - instructorResponses;

  const replacePost = (post: Post) => {
    setBoard({
      ...board,
      posts: [post, ...board.posts.filter((item) => item._id !== post._id)].sort((a, b) =>
        String(b.createdAt).localeCompare(String(a.createdAt)),
      ),
    });
    setSelectedId(post._id);
    setScreen("view");
    setEditing(null);
  };

  const openPost = (post: Post) => {
    setSelectedId(post._id);
    setScreen("view");
    setEditing(null);
    if (!(post.views || []).includes(currentUser._id)) {
      request<Post>(`/api/pazza/posts/${post._id}/view`, "POST", { user: currentUser._id })
        .then(replacePost)
        .catch(() => {});
    }
  };

  return (
    <div id="wd-pazza" className="overflow-hidden rounded border border-neutral-300 bg-white">
      <PazzaBar
        cid={cid}
        courseName={courseName}
        userName={userName}
        active="qa"
        faculty={faculty}
      />
      <div className="sticky top-12 z-10 flex gap-2 overflow-x-auto border-b border-neutral-200 bg-neutral-50 px-3 py-2">
        <button
          type="button"
          onClick={() => setFolderId(null)}
          className={!folderId ? "rounded bg-neutral-900 px-2 py-1 text-sm text-white" : "rounded px-2 py-1 text-sm"}
        >
          All
        </button>
        {board.folders.map((folder) => (
          <button
            key={folder._id}
            type="button"
            onClick={() => setFolderId(folder._id === folderId ? null : folder._id)}
            className={
              folderId === folder._id
                ? "rounded bg-neutral-900 px-2 py-1 text-sm text-white"
                : "rounded px-2 py-1 text-sm"
            }
          >
            {folder.name}
          </button>
        ))}
      </div>
      <div className="flex min-h-[32rem]">
        <button
          type="button"
          aria-label="Toggle list of posts"
          onClick={() => setListOpen((open) => !open)}
          className="w-8 shrink-0 border-r border-neutral-200 text-lg"
        >
          {listOpen ? "◀" : "▶"}
        </button>
        {listOpen ? (
          <aside className="w-80 shrink-0 border-r border-neutral-200">
            <div className="flex gap-2 border-b border-neutral-200 p-2">
              <button
                type="button"
                onClick={() => {
                  setScreen("new");
                  setEditing(null);
                  setSelectedId(null);
                }}
                className="rounded bg-red-700 px-3 py-1 text-sm text-white"
              >
                New Post
              </button>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search posts"
                aria-label="Search posts"
                className="min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
              />
            </div>
            {groups.length === 0 ? <p className="p-3 text-sm text-neutral-500">No posts.</p> : null}
            {groups.map((group) => {
              const closed = closedGroups.includes(group.label);
              return (
                <div key={group.label}>
                  <button
                    type="button"
                    onClick={() =>
                      setClosedGroups((current) =>
                        current.includes(group.label)
                          ? current.filter((item) => item !== group.label)
                          : [...current, group.label],
                      )
                    }
                    className="w-full bg-neutral-100 px-3 py-1 text-left text-sm font-semibold"
                  >
                    {closed ? "▸" : "▾"} {group.label}
                  </button>
                  {closed
                    ? null
                    : group.posts.map((post) => (
                        <button
                          key={post._id}
                          type="button"
                          onClick={() => openPost(post)}
                          className={
                            selectedId === post._id
                              ? "block w-full border-b border-neutral-200 bg-red-50 p-3 text-left"
                              : "block w-full border-b border-neutral-200 p-3 text-left"
                          }
                        >
                          <p className="font-bold">{post.summary}</p>
                          <p className="text-xs uppercase text-neutral-500">{roleLabel(post.authorRole)}</p>
                          <p className="line-clamp-4 text-sm text-neutral-700">{plain(post.details)}</p>
                          <p className="text-xs text-neutral-500">{when(post.createdAt)}</p>
                        </button>
                      ))}
                </div>
              );
            })}
          </aside>
        ) : null}
        <section className="min-w-0 flex-1">
          {screen === "new" || editing ? (
            <NewPost
              key={editing?._id || "new"}
              cid={cid}
              user={currentUser}
              folders={board.folders}
              people={board.people}
              initial={editing}
              onCancel={() => {
                setEditing(null);
                setScreen(selected ? "view" : "glance");
              }}
              onSaved={replacePost}
            />
          ) : selected ? (
            <PostDetail
              post={selected}
              folders={board.folders}
              user={currentUser}
              onChange={replacePost}
              onEdit={() => {
                setEditing(selected);
                setScreen("new");
              }}
              onDelete={() => {
                if (!confirm("Delete this post?")) return;
                request(`/api/pazza/posts/${selected._id}`, "DELETE", {
                  user: currentUser._id,
                  role: currentUser.role,
                })
                  .then(() => {
                    setBoard({
                      ...board,
                      posts: board.posts.filter((item) => item._id !== selected._id),
                    });
                    setSelectedId(null);
                    setScreen("glance");
                  })
                  .catch((caught: unknown) => {
                    setError(caught instanceof Error ? caught.message : "Could not delete");
                  });
              }}
            />
          ) : (
            <div className="p-6">
              <h2 className="mb-4 text-2xl font-semibold">Class at a Glance</h2>
              <ul className="space-y-2">
                <li>{unread === 0 ? "no unread posts" : `${unread} unread posts`}</li>
                <li>{unanswered === 0 ? "no unanswered posts" : `${unanswered} unanswered posts`}</li>
                <li>{board.posts.length} posts</li>
                <li>{instructorResponses} instructor responses</li>
                <li>{studentResponses} student responses</li>
                <li>{board.enrolled} students enrolled</li>
              </ul>
              {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
