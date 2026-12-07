"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { money, request, when } from "@/lib/api";
import type { Movie } from "@/lib/types";

function SearchScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const criteria = params.get("criteria") || "";
  const [term, setTerm] = useState(criteria);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTerm(criteria);
    if (!criteria) {
      setMovies([]);
      return;
    }
    setLoading(true);
    request<Movie[]>(`/api/open/search?criteria=${encodeURIComponent(criteria)}`)
      .then((rows) => {
        setMovies(rows);
        setError("");
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Search failed"))
      .finally(() => setLoading(false));
  }, [criteria]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Search</h1>
      <p className="mt-2 max-w-2xl">Results come from the iTunes song catalog.</p>
      <form
        className="mt-4 flex max-w-xl flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const next = term.trim();
          router.push(next ? `/search?criteria=${encodeURIComponent(next)}` : "/search");
        }}
      >
        <label className="sr-only" htmlFor="criteria">
          Search songs
        </label>
        <input
          id="criteria"
          value={term}
          placeholder="Search songs"
          onChange={(event) => setTerm(event.target.value)}
          className="min-w-48 flex-1 rounded border border-[#d8c7ae] bg-white px-3 py-2"
        />
        <button type="submit" className="rounded bg-[#9c2f2f] px-4 py-2 text-white">
          Search
        </button>
      </form>
      {error ? <p className="mt-4 text-sm text-[#9c2f2f]">{error}</p> : null}
      {loading ? <p className="mt-4">Searching...</p> : null}
      {!criteria && !loading ? <p className="mt-4">Enter a title to see results.</p> : null}
      {criteria && !loading && movies.length === 0 ? <p className="mt-4">No songs matched that search.</p> : null}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {movies.map((movie) => (
          <li key={movie.id} className="flex gap-3 rounded bg-white p-3">
            {movie.artwork ? (
              // iTunes artwork is already a sized remote image.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={movie.artwork} alt="" className="h-24 w-16 shrink-0 rounded object-cover" />
            ) : null}
            <div className="min-w-0 flex-1">
              <Link href={`/details/${movie.id}`} className="text-lg font-semibold underline">
                {movie.title}
              </Link>
              <p className="text-sm text-[#6b6256]">
                {movie.artist} · {movie.genre} · {when(movie.releaseDate)}
              </p>
              <p className="mt-2 text-right tabular-nums">{money(movie.price, movie.currency)}</p>
              <Link href={`/details/${movie.id}`} className="mt-2 inline-block rounded border border-[#1c1915] px-3 py-1 text-sm no-underline">
                Details
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p>Loading search...</p>}>
      <SearchScreen />
    </Suspense>
  );
}
