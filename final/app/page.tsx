"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { request, when } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Bookmark, PublicUser, Review } from "@/lib/types";

type HomeData = {
  recentReviews: Review[];
  recentMembers: PublicUser[];
  mine: { reviews: Review[]; bookmarks: Bookmark[] } | null;
};

export default function HomePage() {
  const { user, ready } = useSession();
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    const query = user ? `?user=${user._id}` : "";
    request<HomeData>(`/api/open/home${query}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load home"));
  }, [ready, user]);

  return (
    <div>
      <p className="text-sm uppercase tracking-wide text-[#9c2f2f]">Song notes for members and critics</p>
      <h1 className="mt-2 max-w-2xl font-[family-name:var(--font-display)] text-5xl leading-tight">
        Find a song. Keep it. Say what you thought.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">
        ReelNote searches the iTunes song catalog, then saves your bookmarks and reviews. Members keep a
        personal shelf. Critics can remove any review from the moderate page.
      </p>
      <p className="mt-4">
        <Link href="/credits" className="text-[#9c2f2f] underline">
          Project team
        </Link>
      </p>
      <form action="/search" className="mt-6 flex max-w-xl flex-wrap gap-2">
        <label className="sr-only" htmlFor="home-search">
          Search songs
        </label>
        <input
          id="home-search"
          name="criteria"
          placeholder="Search songs"
          className="min-w-48 flex-1 rounded border border-[#d8c7ae] bg-white px-3 py-2"
        />
        <button type="submit" className="rounded bg-[#9c2f2f] px-4 py-2 text-white">
          Search
        </button>
      </form>
      {error ? <p className="mt-4 text-sm text-[#9c2f2f]">{error}</p> : null}

      {user && data?.mine ? (
        <section className="mt-10">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Your latest notes</h2>
          {data.mine.reviews.length === 0 && data.mine.bookmarks.length === 0 ? (
            <p className="mt-2">
              You have not saved anything yet.{" "}
              <Link href="/search" className="underline">
                Search for a song
              </Link>
              .
            </p>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.mine.reviews.map((review) => (
              <Link key={review._id} href={`/details/${review.movieId}`} className="rounded bg-white p-4 no-underline">
                <p className="font-semibold">{review.movieTitle}</p>
                <p className="mt-1 text-sm">{review.text}</p>
                <p className="mt-2 text-right text-sm tabular-nums">{review.rating}/5</p>
              </Link>
            ))}
            {data.mine.bookmarks.map((bookmark) => (
              <Link key={bookmark._id} href={`/details/${bookmark.movieId}`} className="rounded bg-white p-4 no-underline">
                <p className="text-sm text-[#6b6256]">Bookmark</p>
                <p className="font-semibold">{bookmark.movieTitle}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Latest reviews</h2>
        {!data ? <p className="mt-2">Loading reviews...</p> : null}
        {data && data.recentReviews.length === 0 ? (
          <p className="mt-2">
            No reviews yet.{" "}
            <Link href="/search" className="underline">
              Be the first
            </Link>
            .
          </p>
        ) : null}
        <ul className="mt-4 space-y-3">
          {data?.recentReviews.map((review) => (
            <li key={review._id} className="rounded bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/details/${review.movieId}`} className="text-lg font-semibold underline">
                  {review.movieTitle}
                </Link>
                <span className="text-right tabular-nums">{review.rating}/5</span>
              </div>
              <p className="mt-2">{review.text}</p>
              <p className="mt-2 text-sm text-[#6b6256]">
                <Link href={`/profile/${review.user}`} className="underline">
                  {review.authorName}
                </Link>{" "}
                · {when(review.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Newest members</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {data?.recentMembers.map((member) => (
            <li key={member._id}>
              <Link href={`/profile/${member._id}`} className="block rounded bg-white p-4 no-underline">
                <p className="font-semibold">
                  {member.firstName} {member.lastName}
                </p>
                <p className="text-sm text-[#6b6256]">
                  {member.role === "CRITIC" ? `Critic · ${member.outlet}` : `Member · ${member.favoriteGenre}`}
                </p>
                <p className="mt-1 text-right text-sm">{when(member.createdAt)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
