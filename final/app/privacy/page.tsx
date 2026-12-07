import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Privacy</h1>
      <p className="mt-4 leading-relaxed">
        ReelNote stores the account you create, the reviews you write, the songs you bookmark, and the
        people you follow. Passwords are saved on the server and are not shown again unless you choose
        Show password while typing. Email and phone stay on your own profile. Other members see your name,
        role, bio, reviews, and bookmarks.
      </p>
      <p className="mt-4 leading-relaxed">
        Song search results come from Apple&apos;s iTunes Search API. ReelNote does not sell account data.
      </p>
      <p className="mt-6">
        <Link className="underline" href="/">
          Back to home
        </Link>
      </p>
    </div>
  );
}
