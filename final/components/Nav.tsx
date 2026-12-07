"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";

export default function Nav() {
  const { user, setUser } = useSession();
  const link = "rounded px-3 py-2 no-underline hover:bg-[#efe4d2]";

  return (
    <header className="border-b border-[#e2d3bc] bg-[#f7f1e6]">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
        <Link href="/" className="mr-2 font-[family-name:var(--font-display)] text-2xl text-[#9c2f2f] no-underline">
          ReelNote
        </Link>
        <Link href="/search" className={link}>
          Search
        </Link>
        {user?.role === "CRITIC" ? (
          <Link href="/moderate" className={link}>
            Moderate
          </Link>
        ) : null}
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <Link href="/credits" className={link}>
            Project team
          </Link>
          {user ? (
            <>
              <Link href="/profile" className={link}>
                {user.firstName}
              </Link>
              <button type="button" className={link} onClick={() => setUser(null)}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={link}>
                Login
              </Link>
              <Link href="/register" className="rounded bg-[#9c2f2f] px-3 py-2 text-white no-underline">
                Register
              </Link>
            </>
          )}
        </span>
      </div>
    </header>
  );
}
