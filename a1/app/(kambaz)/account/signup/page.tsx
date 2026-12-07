"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiBase } from "../../client";
import { signIn } from "../../session";
import { useAccountContext } from "../AccountContext";

export default function Signup() {
  const router = useRouter();
  const { setCurrentUser } = useAccountContext();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("STUDENT");

  return (
    <div id="wd-signup-screen" className="max-w-md">
      <h1 className="mb-4 text-3xl font-normal">Sign up</h1>
      <label htmlFor="wd-username" className="mb-1 block text-sm">
        Username
      </label>
      <input
        id="wd-username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="mb-3 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <label htmlFor="wd-password" className="mb-1 block text-sm">
        Password
      </label>
      <input
        id="wd-password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mb-3 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <label htmlFor="wd-role" className="mb-1 block text-sm">
        Role
      </label>
      <select
        id="wd-role"
        className="mb-3 w-full rounded border border-neutral-300 px-3 py-2"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <label htmlFor="wd-verify" className="mb-1 block text-sm">
        Verify password
      </label>
      <input
        id="wd-verify"
        type="password"
        className="mb-4 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <button
        type="button"
        className="rounded bg-red-600 px-4 py-2 text-white"
        onClick={async () => {
          const base = apiBase();
          if (base && username) {
            const response = await fetch(`${base}/api/users/signup`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ username, password, role }),
            }).catch(() => null);
            if (response?.ok) setCurrentUser(await response.json());
          }
          signIn();
          router.push("/account/profile");
        }}
      >
        Sign up
      </button>
      <p className="mt-4">
        <Link href="/account/signin" className="text-red-600 no-underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
