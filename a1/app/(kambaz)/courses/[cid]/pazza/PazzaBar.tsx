"use client";

import Link from "next/link";

export default function PazzaBar({
  cid,
  courseName,
  userName,
  active,
  faculty,
}: {
  cid: string;
  courseName: string;
  userName: string;
  active: "qa" | "manage";
  faculty: boolean;
}) {
  const tab = (name: "qa" | "manage", label: string, href: string) => (
    <Link
      href={href}
      className={
        active === name
          ? "font-bold text-neutral-900 underline"
          : "text-neutral-600 no-underline"
      }
    >
      {label}
    </Link>
  );

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-neutral-300 bg-white px-3 py-2">
      <span className="text-xl font-semibold text-red-700">pazza</span>
      <span className="font-medium">{courseName}</span>
      {tab("qa", "Q&A", `/courses/${cid}/pazza`)}
      {faculty ? tab("manage", "Manage Class", `/courses/${cid}/pazza/manage`) : null}
      <span className="ml-auto text-sm">{userName}</span>
    </div>
  );
}
