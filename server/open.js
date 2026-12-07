import mongoose from "mongoose";
import { usingMongo } from "./db.js";

const baseSchema = new mongoose.Schema(
  {
    _id: String,
    username: String,
    password: String,
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    bio: String,
    createdAt: String,
  },
  { discriminatorKey: "role", strict: false, versionKey: false },
);
const OpenUser = mongoose.model("OpenUser", baseSchema);
const MemberModel = OpenUser.discriminator(
  "MEMBER",
  new mongoose.Schema({ favoriteGenre: String }, { versionKey: false }),
);
const CriticModel = OpenUser.discriminator(
  "CRITIC",
  new mongoose.Schema({ outlet: String }, { versionKey: false }),
);
const reviewSchema = new mongoose.Schema(
  {
    _id: String,
    user: String,
    movieId: String,
    movieTitle: String,
    artwork: String,
    text: String,
    rating: Number,
    createdAt: String,
  },
  { strict: false, versionKey: false },
);
const bookmarkSchema = new mongoose.Schema(
  { _id: String, user: String, movieId: String, movieTitle: String, artwork: String, createdAt: String },
  { strict: false, versionKey: false },
);
const followSchema = new mongoose.Schema(
  { _id: String, follower: String, following: String, createdAt: String },
  { strict: false, versionKey: false },
);
const ReviewModel = mongoose.model("OpenReview", reviewSchema);
const BookmarkModel = mongoose.model("OpenBookmark", bookmarkSchema);
const FollowModel = mongoose.model("OpenFollow", followSchema);

let users = [];
let reviews = [];
let bookmarks = [];
let follows = [];
let sequence = 0;
const newId = () => `${Date.now()}${sequence++}`;

const clean = (user, includePrivate) => {
  if (!user) return null;
  const copy = { ...user, _id: String(user._id) };
  delete copy.password;
  if (!includePrivate) {
    delete copy.email;
    delete copy.phone;
  }
  return copy;
};

async function allUsers() {
  return usingMongo() ? OpenUser.find().lean() : users;
}
async function allReviews() {
  return usingMongo() ? ReviewModel.find().lean() : reviews;
}
async function allBookmarks() {
  return usingMongo() ? BookmarkModel.find().lean() : bookmarks;
}
async function allFollows() {
  return usingMongo() ? FollowModel.find().lean() : follows;
}

async function findUser(id) {
  const row = usingMongo()
    ? await OpenUser.findById(id).lean()
    : users.find((user) => user._id === id);
  return row ? { ...row, _id: String(row._id) } : null;
}

async function nameOf(userId) {
  const user = await findUser(userId);
  return user ? `${user.firstName} ${user.lastName}` : "Member";
}

async function decorateReview(review) {
  return {
    ...review,
    _id: String(review._id),
    authorName: await nameOf(review.user),
  };
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));
}

export async function register(body) {
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const email = String(body.email || "").trim();
  const role = body.role === "CRITIC" ? "CRITIC" : "MEMBER";
  const favoriteGenre = String(body.favoriteGenre || "").trim();
  const outlet = String(body.outlet || "").trim();
  if (!username || username.length < 3) return { error: "Username must be at least 3 characters." };
  if (/\s/.test(username)) return { error: "Username cannot contain spaces." };
  if (!password || password.length < 4) return { error: "Password must be at least 4 characters." };
  if (!firstName || !lastName) return { error: "First and last name are required." };
  if (!validEmail(email)) return { error: "A valid email is required." };
  if (role === "MEMBER" && !favoriteGenre) return { error: "Favorite genre is required for members." };
  if (role === "CRITIC" && !outlet) return { error: "Publication is required for critics." };
  const existing = (await allUsers()).find(
    (user) => user.username.toLowerCase() === username.toLowerCase(),
  );
  if (existing) return { error: "Username already taken." };
  const user = {
    _id: newId(),
    username,
    password,
    firstName,
    lastName,
    email,
    phone: String(body.phone || "").trim(),
    bio: String(body.bio || "").trim(),
    role,
    favoriteGenre: role === "MEMBER" ? favoriteGenre : "",
    outlet: role === "CRITIC" ? outlet : "",
    createdAt: new Date().toISOString(),
  };
  if (usingMongo()) {
    const Model = role === "CRITIC" ? CriticModel : MemberModel;
    await Model.create(user);
  } else users = [...users, user];
  return { user: clean(user, true) };
}

export async function login(body) {
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  const user = (await allUsers()).find(
    (item) => item.username.toLowerCase() === username && item.password === password,
  );
  if (!user) return { error: "Username or password is incorrect." };
  return { user: clean(user, true) };
}

export async function getProfile(id, viewerId) {
  const user = await findUser(id);
  if (!user) return null;
  const own = viewerId && viewerId === user._id;
  const [reviewRows, bookmarkRows, followRows] = await Promise.all([
    allReviews(),
    allBookmarks(),
    allFollows(),
  ]);
  const people = await allUsers();
  const publicPeople = people.map((person) => clean(person, false));
  const followingIds = followRows.filter((row) => row.follower === user._id).map((row) => row.following);
  const followerIds = followRows.filter((row) => row.following === user._id).map((row) => row.follower);
  const userReviews = [];
  for (const review of reviewRows.filter((row) => row.user === user._id)) {
    userReviews.push(await decorateReview(review));
  }
  userReviews.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return {
    user: clean(user, own),
    reviews: userReviews,
    bookmarks: bookmarkRows
      .filter((row) => row.user === user._id)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    following: publicPeople.filter((person) => followingIds.includes(person._id)),
    followers: publicPeople.filter((person) => followerIds.includes(person._id)),
    viewerFollows: Boolean(
      viewerId && followRows.some((row) => row.follower === viewerId && row.following === user._id),
    ),
  };
}

export async function updateProfile(id, body) {
  const user = await findUser(id);
  if (!user) return null;
  if (body.viewer && body.viewer !== id) return { error: "You can only edit your own profile." };
  if (body.username && String(body.username).trim() !== user.username) {
    return { error: "Username cannot be changed." };
  }
  const email = body.email !== undefined ? String(body.email).trim() : user.email;
  if (!validEmail(email)) return { error: "A valid email is required." };
  const next = {
    ...user,
    firstName: String(body.firstName ?? user.firstName).trim() || user.firstName,
    lastName: String(body.lastName ?? user.lastName).trim() || user.lastName,
    email,
    phone: body.phone !== undefined ? String(body.phone).trim() : user.phone,
    bio: body.bio !== undefined ? String(body.bio).trim() : user.bio,
    favoriteGenre:
      user.role === "MEMBER"
        ? String(body.favoriteGenre ?? user.favoriteGenre).trim()
        : user.favoriteGenre,
    outlet: user.role === "CRITIC" ? String(body.outlet ?? user.outlet).trim() : user.outlet,
  };
  if (user.role === "MEMBER" && !next.favoriteGenre) return { error: "Favorite genre is required." };
  if (user.role === "CRITIC" && !next.outlet) return { error: "Publication is required." };
  if (usingMongo()) await OpenUser.replaceOne({ _id: id }, next);
  else users = users.map((item) => (item._id === id ? next : item));
  return { user: clean(next, true) };
}

export async function home(userId) {
  const reviewRows = (await allReviews()).sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt)),
  );
  const recentReviews = [];
  for (const review of reviewRows.slice(0, 6)) recentReviews.push(await decorateReview(review));
  const recentMembers = (await allUsers())
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 6)
    .map((user) => clean(user, false));
  let mine = null;
  if (userId) {
    const mineReviews = [];
    for (const review of reviewRows.filter((row) => row.user === userId).slice(0, 4)) {
      mineReviews.push(await decorateReview(review));
    }
    const mineBookmarks = (await allBookmarks())
      .filter((row) => row.user === userId)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 4);
    mine = { reviews: mineReviews, bookmarks: mineBookmarks };
  }
  return { recentReviews, recentMembers, mine };
}

export async function movieBundle(movieId) {
  const rows = (await allReviews())
    .filter((review) => String(review.movieId) === String(movieId))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const decorated = [];
  for (const review of rows) decorated.push(await decorateReview(review));
  return { reviews: decorated };
}

export async function addReview(body) {
  const user = await findUser(body.user);
  if (!user) return { error: "Sign in to write a review." };
  const text = String(body.text || "").trim();
  const rating = Number(body.rating);
  if (!text) return { error: "Review text is required." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Rating must be from 1 to 5." };
  if (!body.movieId || !body.movieTitle) return { error: "Movie is required." };
  const review = {
    _id: newId(),
    user: user._id,
    movieId: String(body.movieId),
    movieTitle: String(body.movieTitle),
    artwork: String(body.artwork || ""),
    text,
    rating,
    createdAt: new Date().toISOString(),
  };
  if (usingMongo()) await ReviewModel.create(review);
  else reviews = [review, ...reviews];
  return { review: await decorateReview(review) };
}

export async function deleteReview(id, body) {
  const rows = await allReviews();
  const review = rows.find((item) => String(item._id) === String(id));
  if (!review) return null;
  const viewer = await findUser(body.user);
  if (!viewer) return { error: "Sign in to delete a review." };
  if (viewer._id !== review.user && viewer.role !== "CRITIC") {
    return { error: "Only the author or a critic can delete this review." };
  }
  if (usingMongo()) await ReviewModel.deleteOne({ _id: id });
  else reviews = reviews.filter((item) => item._id !== id);
  return { ok: true };
}

export async function listReviews() {
  const rows = (await allReviews()).sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt)),
  );
  const decorated = [];
  for (const review of rows) decorated.push(await decorateReview(review));
  return decorated;
}

export async function addBookmark(body) {
  const user = await findUser(body.user);
  if (!user) return { error: "Sign in to bookmark a movie." };
  if (!body.movieId || !body.movieTitle) return { error: "Movie is required." };
  const existing = (await allBookmarks()).find(
    (item) => item.user === user._id && String(item.movieId) === String(body.movieId),
  );
  if (existing) return { bookmark: existing };
  const bookmark = {
    _id: newId(),
    user: user._id,
    movieId: String(body.movieId),
    movieTitle: String(body.movieTitle),
    artwork: String(body.artwork || ""),
    createdAt: new Date().toISOString(),
  };
  if (usingMongo()) await BookmarkModel.create(bookmark);
  else bookmarks = [bookmark, ...bookmarks];
  return { bookmark };
}

export async function removeBookmark(movieId, userId) {
  if (usingMongo()) await BookmarkModel.deleteMany({ user: userId, movieId: String(movieId) });
  else bookmarks = bookmarks.filter((item) => !(item.user === userId && item.movieId === String(movieId)));
  return { ok: true };
}

export async function bookmarksFor(userId, movieId) {
  const rows = await allBookmarks();
  return rows.some((item) => item.user === userId && String(item.movieId) === String(movieId));
}

export async function follow(body) {
  const follower = await findUser(body.user);
  const following = await findUser(body.following);
  if (!follower) return { error: "Sign in to follow someone." };
  if (!following) return { error: "That member was not found." };
  if (follower._id === following._id) return { error: "You cannot follow yourself." };
  const existing = (await allFollows()).find(
    (item) => item.follower === follower._id && item.following === following._id,
  );
  if (existing) return { follow: existing };
  const row = {
    _id: newId(),
    follower: follower._id,
    following: following._id,
    createdAt: new Date().toISOString(),
  };
  if (usingMongo()) await FollowModel.create(row);
  else follows = [...follows, row];
  return { follow: row };
}

export async function unfollow(userId, followingId) {
  if (usingMongo()) await FollowModel.deleteMany({ follower: userId, following: followingId });
  else follows = follows.filter((item) => !(item.follower === userId && item.following === followingId));
  return { ok: true };
}

const slim = (item) => ({
  id: String(item.trackId || item.collectionId || ""),
  title: item.trackName || item.collectionName || "Untitled",
  artist: item.artistName || "",
  artwork: item.artworkUrl100 ? item.artworkUrl100.replace("100x100bb", "300x300bb") : "",
  genre: item.primaryGenreName || "",
  releaseDate: item.releaseDate || "",
  description:
    item.longDescription ||
    item.shortDescription ||
    [item.collectionName, item.primaryGenreName].filter(Boolean).join(" · "),
  price: item.trackPrice ?? item.collectionPrice ?? null,
  currency: item.currency || "USD",
});

export async function searchMovies(term) {
  const query = String(term || "").trim();
  if (!query) return [];
  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=24`,
  );
  if (!response.ok) return [];
  const data = await response.json();
  return (data.results || []).map(slim).filter((movie) => movie.id);
}

export async function movieDetails(id) {
  const response = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}`);
  if (!response.ok) return null;
  const data = await response.json();
  const item = (data.results || []).find((row) => String(row.trackId) === String(id));
  return item ? slim(item) : null;
}
