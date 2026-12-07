"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { request } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { SessionUser } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const user = await request<SessionUser>("/api/open/login", "POST", { username, password });
      setUser(user);
      router.push("/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not log in");
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-md rounded bg-white p-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Login</h1>
      <p className="mt-2 text-sm">
        New here?{" "}
        <Link href="/register" className="underline">
          Register
        </Link>
      </p>
      <label className="mt-4 block text-sm" htmlFor="username">
        Username
      </label>
      <input
        id="username"
        value={username}
        placeholder="username"
        onChange={(event) => setUsername(event.target.value)}
        className="mt-1 w-full rounded border border-[#d8c7ae] px-3 py-2"
      />
      <label className="mt-4 block text-sm" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        type={show ? "text" : "password"}
        value={password}
        placeholder="password"
        onChange={(event) => setPassword(event.target.value)}
        className="mt-1 w-full rounded border border-[#d8c7ae] px-3 py-2"
      />
      <label className="mt-2 block text-sm">
        <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} className="mr-2" />
        Show password
      </label>
      {error ? <p className="mt-3 text-sm text-[#9c2f2f]">{error}</p> : null}
      <button type="submit" className="mt-4 rounded bg-[#9c2f2f] px-4 py-2 text-white">
        Login
      </button>
    </form>
  );
}
