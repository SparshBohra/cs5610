"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { money, request, when } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Movie, Review } from "@/lib/types";

type Detail = { movie: Movie; reviews: Review[]; saved: boolean };

export default function DetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, ready } = useSession();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [text, setText] = useState("");
  const [rating, setRating] = useState("5");
  const [error, setError] = useState("");

  const load = () => {
    const query = user ? `?user=${user._id}` : "";
    return request<Detail>(`/api/open/movies/${id}${query}`).then(setDetail);
  };

  useEffect(() => {
    if (!ready) return;
    load().catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Song not found"));
    // load closes over the current user id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?._id, id]);

  if (!detail && !error) return <p>Loading song...</p>;
  if (!detail) return <p>{error}</p>;
  const { movie } = detail;

  const requireLogin = () => {
    router.push("/login");
  };

  const bookmark = async () => {
    if (!user) return requireLogin();
    setError("");
    try {
      if (detail.saved) {
        await request(`/api/open/bookmarks/${movie.id}`, "DELETE", { user: user._id });
      } else {
        await request("/api/open/bookmarks", "POST", {
          user: user._id,
          movieId: movie.id,
          movieTitle: movie.title,
          artwork: movie.artwork,
        });
      }
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update bookmark");
    }
  };

  const review = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return requireLogin();
    setError("");
    try {
      await request("/api/open/reviews", "POST", {
        user: user._id,
        movieId: movie.id,
        movieTitle: movie.title,
        artwork: movie.artwork,
        text,
        rating: Number(rating),
      });
      setText("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not post review");
    }
  };

  const remove = async (reviewId: string) => {
    if (!user) return;
    if (!confirm("Delete this review?")) return;
    try {
      await request(`/api/open/reviews/${reviewId}`, "DELETE", { user: user._id });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete review");
    }
  };

  return (
    <article>
      <p className="text-sm">
        <Link href="/search" className="underline">
          Back to search
        </Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-5">
        {movie.artwork ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={movie.artwork} alt="" className="h-60 w-40 rounded object-cover" />
        ) : null}
        <div className="min-w-60 flex-1">
          <h1 className="font-[family-name:var(--font-display)] text-4xl">{movie.title}</h1>
          <p className="mt-2 text-[#6b6256]">
            {movie.artist} · {movie.genre} · {when(movie.releaseDate)}
          </p>
          <p className="mt-3 max-w-xl text-right text-lg tabular-nums">{money(movie.price, movie.currency)}</p>
          <p className="mt-4 max-w-2xl leading-relaxed">{movie.description || "No description from iTunes."}</p>
          <button type="button" onClick={bookmark} className="mt-4 rounded border border-[#1c1915] px-4 py-2">
            {detail.saved ? "Remove bookmark" : "Bookmark"}
          </button>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Reviews</h2>
        {detail.reviews.length === 0 ? <p className="mt-2">No reviews yet.</p> : null}
        <ul className="mt-4 space-y-3">
          {detail.reviews.map((item) => (
            <li key={item._id} className="rounded bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/profile/${item.user}`} className="underline">
                  {item.authorName}
                </Link>
                <span className="text-right tabular-nums">{item.rating}/5</span>
              </div>
              <p className="mt-2">{item.text}</p>
              <p className="mt-2 text-sm text-[#6b6256]">{when(item.createdAt)}</p>
              {user && (user._id === item.user || user.role === "CRITIC") ? (
                <button type="button" className="mt-2 text-sm text-[#9c2f2f]" onClick={() => remove(item._id)}>
                  Delete
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={review} className="mt-8 max-w-xl rounded bg-white p-4">
        <h2 className="text-xl font-semibold">Write a review</h2>
        {!user ? (
          <p className="mt-2 text-sm">
            <Link href="/login" className="underline">
              Login
            </Link>{" "}
            to bookmark or review. You can keep reading without an account.
          </p>
        ) : null}
        <label className="mt-3 block text-sm" htmlFor="rating">
          Rating
        </label>
        <select
          id="rating"
          value={rating}
          onChange={(event) => setRating(event.target.value)}
          className="mt-1 w-full rounded border border-[#d8c7ae] px-3 py-2"
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <label className="mt-3 block text-sm" htmlFor="review">
          Review
        </label>
        <textarea
          id="review"
          value={text}
          placeholder="What stayed with you?"
          onChange={(event) => setText(event.target.value)}
          className="mt-1 min-h-28 w-full rounded border border-[#d8c7ae] px-3 py-2"
        />
        {error ? <p className="mt-2 text-sm text-[#9c2f2f]">{error}</p> : null}
        <button type="submit" className="mt-3 rounded bg-[#9c2f2f] px-4 py-2 text-white">
          Post review
        </button>
      </form>
    </article>
  );
}
