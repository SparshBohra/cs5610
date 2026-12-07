"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "reelnote-privacy";

export default function PrivacyNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(localStorage.getItem(KEY) !== "1");
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e2d3bc] bg-[#fffaf3] p-4 shadow-lg">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-3">
        <p className="min-w-60 flex-1 text-sm">
          ReelNote stores your account, reviews, and bookmarks. Read the{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>{" "}
          before you continue.
        </p>
        <button
          type="button"
          className="rounded bg-[#1c1915] px-4 py-2 text-white"
          onClick={() => {
            localStorage.setItem(KEY, "1");
            setOpen(false);
          }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
