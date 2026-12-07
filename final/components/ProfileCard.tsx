"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { request, when } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { ProfilePayload, SessionUser } from "@/lib/types";

export default function ProfileCard({ profileId }: { profileId: string }) {
  const { user, setUser, ready } = useSession();
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [draft, setDraft] = useState<SessionUser | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  const load = (viewer?: string) => {
    const query = viewer ? `?viewer=${viewer}` : "";
    return request<ProfilePayload>(`/api/open/users/${profileId}${query}`).then(setProfile);
  };

  useEffect(() => {
    if (!ready) return;
    load(user?._id).catch((caught: unknown) =>
      setError(caught instanceof Error ? caught.message : "Profile not found"),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, profileId, user?._id]);

  if (!profile && !error) return <p>Loading profile...</p>;
  if (!profile) return <p>{error}</p>;
  const person = profile.user;
  const own = user?._id === person._id;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft || !user) return;
    setError("");
    try {
      const updated = await request<SessionUser>(`/api/open/users/${person._id}`, "PUT", {
        ...draft,
        viewer: user._id,
        username: person.username,
      });
      setUser(updated);
      setEditing(false);
      await load(user._id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save profile");
    }
  };

  const toggleFollow = async () => {
    if (!user) return;
    setError("");
    try {
      if (profile.viewerFollows) await request(`/api/open/follows/${person._id}`, "DELETE", { user: user._id });
      else await request("/api/open/follows", "POST", { user: user._id, following: person._id });
      await load(user._id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update follow");
    }
  };

  return (
    <div>
      <p className="text-sm">
        <Link href="/" className="underline">
          Home
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl">
            {person.firstName} {person.lastName}
          </h1>
          <p className="mt-1 text-[#6b6256]">
            @{person.username} · {person.role === "CRITIC" ? "Critic" : "Member"}
            {person.role === "CRITIC" && person.outlet ? ` · ${person.outlet}` : ""}
            {person.role === "MEMBER" && person.favoriteGenre ? ` · ${person.favoriteGenre}` : ""}
          </p>
        </div>
        {user && !own ? (
          <button type="button" onClick={toggleFollow} className="rounded bg-[#1c1915] px-4 py-2 text-white">
            {profile.viewerFollows ? "Unfollow" : "Follow"}
          </button>
        ) : null}
        {!user && !own ? (
          <Link href="/login" className="rounded border border-[#1c1915] px-4 py-2 no-underline">
            Login to follow
          </Link>
        ) : null}
      </div>
      {person.bio ? <p className="mt-4 max-w-2xl">{person.bio}</p> : null}
      <p className="mt-2 text-sm text-[#6b6256]">Joined {when(person.createdAt)}</p>

      {own ? (
        <section className="mt-6 rounded bg-white p-4">
          <h2 className="text-xl font-semibold">Private details</h2>
          <p className="mt-2">Email {person.email || "—"}</p>
          <p>Phone {person.phone || "—"}</p>
          <button
            type="button"
            className="mt-3 text-[#9c2f2f] underline"
            onClick={() => {
              setDraft(person);
              setEditing((open) => !open);
            }}
          >
            {editing ? "Close editor" : "Edit profile"}
          </button>
          {editing && draft ? (
            <form onSubmit={save} className="mt-4 grid max-w-md gap-3">
              <label className="text-sm">
                Username
                <input value={person.username} disabled className="mt-1 w-full rounded border bg-[#f3ecdf] px-3 py-2" />
              </label>
              <label className="text-sm">
                First name
                <input value={draft.firstName} placeholder="First name" onChange={(event) => setDraft({ ...draft, firstName: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
              </label>
              <label className="text-sm">
                Last name
                <input value={draft.lastName} placeholder="Last name" onChange={(event) => setDraft({ ...draft, lastName: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
              </label>
              <label className="text-sm">
                Email
                <input type="email" value={draft.email || ""} placeholder="email@example.com" onChange={(event) => setDraft({ ...draft, email: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
              </label>
              <label className="text-sm">
                Phone
                <input type="tel" value={draft.phone || ""} placeholder="Phone" onChange={(event) => setDraft({ ...draft, phone: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
              </label>
              <label className="text-sm">
                Bio
                <textarea value={draft.bio || ""} placeholder="A short bio" onChange={(event) => setDraft({ ...draft, bio: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
              </label>
              {person.role === "MEMBER" ? (
                <label className="text-sm">
                  Favorite genre
                  <input value={draft.favoriteGenre || ""} placeholder="Genre" onChange={(event) => setDraft({ ...draft, favoriteGenre: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
                </label>
              ) : (
                <label className="text-sm">
                  Publication
                  <input value={draft.outlet || ""} placeholder="Publication" onChange={(event) => setDraft({ ...draft, outlet: event.target.value })} className="mt-1 w-full rounded border px-3 py-2" />
                </label>
              )}
              <button type="submit" className="w-fit rounded bg-[#9c2f2f] px-4 py-2 text-white">
                Save
              </button>
            </form>
          ) : null}
        </section>
      ) : null}

      {error ? <p className="mt-3 text-sm text-[#9c2f2f]">{error}</p> : null}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold">Reviews</h2>
          {profile.reviews.length === 0 ? <p className="mt-2 text-sm">No reviews yet.</p> : null}
          <ul className="mt-3 space-y-2">
            {profile.reviews.map((review) => (
              <li key={review._id}>
                <Link href={`/details/${review.movieId}`} className="underline">
                  {review.movieTitle}
                </Link>
                <span className="ml-2 tabular-nums">{review.rating}/5</span>
                <p className="text-sm text-[#6b6256]">{review.text}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Bookmarks</h2>
          {profile.bookmarks.length === 0 ? <p className="mt-2 text-sm">No bookmarks yet.</p> : null}
          <ul className="mt-3 space-y-2">
            {profile.bookmarks.map((bookmark) => (
              <li key={bookmark._id}>
                <Link href={`/details/${bookmark.movieId}`} className="underline">
                  {bookmark.movieTitle}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Following</h2>
          {profile.following.length === 0 ? <p className="mt-2 text-sm">Not following anyone.</p> : null}
          <ul className="mt-3 space-y-2">
            {profile.following.map((personLink) => (
              <li key={personLink._id}>
                <Link href={`/profile/${personLink._id}`} className="underline">
                  {personLink.firstName} {personLink.lastName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">Followers</h2>
          {profile.followers.length === 0 ? <p className="mt-2 text-sm">No followers yet.</p> : null}
          <ul className="mt-3 space-y-2">
            {profile.followers.map((personLink) => (
              <li key={personLink._id}>
                <Link href={`/profile/${personLink._id}`} className="underline">
                  {personLink.firstName} {personLink.lastName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
