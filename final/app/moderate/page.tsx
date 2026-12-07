"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { request, when } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Review } from "@/lib/types";

export default function ModeratePage() {
  const { user, ready } = useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || user?.role !== "CRITIC") return;
    request<Review[]>("/api/open/reviews")
      .then(setReviews)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load reviews"));
  }, [ready, user]);

  if (!ready) return <p>Loading...</p>;
  if (!user) {
    return (
      <p>
        <Link href="/login" className="underline">
          Login
        </Link>{" "}
        as a critic to moderate reviews.
      </p>
    );
  }
  if (user.role !== "CRITIC") return <p>Only critics can open the moderate page.</p>;

  const remove = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      await request(`/api/open/reviews/${id}`, "DELETE", { user: user._id });
      setReviews(reviews.filter((review) => review._id !== id));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete review");
    }
  };

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Moderate</h1>
      <p className="mt-2 max-w-2xl">Critics can remove any review. Members do not see this page in the menu.</p>
      {error ? <p className="mt-3 text-sm text-[#9c2f2f]">{error}</p> : null}
      <ul className="mt-6 space-y-3">
        {reviews.map((review) => (
          <li key={review._id} className="rounded bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/details/${review.movieId}`} className="font-semibold underline">
                {review.movieTitle}
              </Link>
              <span className="tabular-nums">{review.rating}/5</span>
            </div>
            <p className="mt-2">{review.text}</p>
            <p className="mt-2 text-sm text-[#6b6256]">
              <Link href={`/profile/${review.user}`} className="underline">
                {review.authorName}
              </Link>{" "}
              · {when(review.createdAt)}
            </p>
            <button type="button" className="mt-2 text-sm text-[#9c2f2f]" onClick={() => remove(review._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {reviews.length === 0 ? <p className="mt-4">No reviews to moderate.</p> : null}
    </div>
  );
}
