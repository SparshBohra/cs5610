import Link from "next/link";

export default function CreditsPage() {
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Project team</h1>
      <p className="mt-4">Sparsh Bohra, CS5610 section 17395</p>
      <p className="mt-3">
        Frontend:{" "}
        <a className="text-[#9c2f2f] underline" href="https://github.com/SparshBohra/cs5610/tree/main/final">
          https://github.com/SparshBohra/cs5610/tree/main/final
        </a>
      </p>
      <p className="mt-2">
        Server:{" "}
        <a className="text-[#9c2f2f] underline" href="https://github.com/SparshBohra/cs5610/tree/main/server">
          https://github.com/SparshBohra/cs5610/tree/main/server
        </a>
      </p>
      <p className="mt-6">
        <Link className="underline" href="/">
          Back to home
        </Link>
      </p>
    </div>
  );
}
