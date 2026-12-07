import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Outfit } from "next/font/google";
import { SessionProvider } from "@/lib/session";
import Nav from "@/components/Nav";
import PrivacyNotice from "@/components/PrivacyNotice";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "ReelNote",
  description: "Search songs, save them, and write reviews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} font-[family-name:var(--font-sans)] antialiased`}>
        <SessionProvider>
          <Nav />
          <main className="mx-auto w-full max-w-5xl px-4 py-8">{children}</main>
          <footer className="mx-auto flex w-full max-w-5xl flex-wrap gap-x-4 gap-y-2 px-4 pb-16 text-sm">
            <Link className="underline" href="/">
              Home
            </Link>
            <Link className="underline" href="/search">
              Search
            </Link>
            <Link className="underline" href="/credits">
              Project team
            </Link>
            <Link className="underline" href="/privacy">
              Privacy
            </Link>
          </footer>
          <PrivacyNotice />
        </SessionProvider>
      </body>
    </html>
  );
}
