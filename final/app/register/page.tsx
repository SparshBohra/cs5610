"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { request } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Role, SessionUser } from "@/lib/types";

const field = "mt-1 w-full rounded border border-[#d8c7ae] px-3 py-2";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useSession();
  const [form, setForm] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "MEMBER" as Role,
    favoriteGenre: "",
    outlet: "",
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const user = await request<SessionUser>("/api/open/register", "POST", form);
      setUser(user);
      router.push("/profile");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not register");
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-md rounded bg-white p-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Register</h1>
      <p className="mt-2 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Login
        </Link>
      </p>
      <label className="mt-4 block text-sm" htmlFor="username">Username</label>
      <input id="username" value={form.username} placeholder="username" onChange={(event) => set("username", event.target.value)} className={field} />
      <label className="mt-4 block text-sm" htmlFor="password">Password</label>
      <input id="password" type={show ? "text" : "password"} value={form.password} placeholder="password" onChange={(event) => set("password", event.target.value)} className={field} />
      <label className="mt-2 block text-sm">
        <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} className="mr-2" />
        Show password
      </label>
      <label className="mt-4 block text-sm" htmlFor="first">First name</label>
      <input id="first" value={form.firstName} placeholder="First name" onChange={(event) => set("firstName", event.target.value)} className={field} />
      <label className="mt-4 block text-sm" htmlFor="last">Last name</label>
      <input id="last" value={form.lastName} placeholder="Last name" onChange={(event) => set("lastName", event.target.value)} className={field} />
      <label className="mt-4 block text-sm" htmlFor="email">Email</label>
      <input id="email" type="email" value={form.email} placeholder="email@example.com" onChange={(event) => set("email", event.target.value)} className={field} />
      <label className="mt-4 block text-sm" htmlFor="phone">Phone</label>
      <input id="phone" type="tel" value={form.phone} placeholder="Phone" onChange={(event) => set("phone", event.target.value)} className={field} />
      <fieldset className="mt-4">
        <legend className="text-sm">Role</legend>
        <label className="mt-2 block">
          <input type="radio" name="role" checked={form.role === "MEMBER"} onChange={() => set("role", "MEMBER")} className="mr-2" />
          Member
        </label>
        <label className="mt-1 block">
          <input type="radio" name="role" checked={form.role === "CRITIC"} onChange={() => set("role", "CRITIC")} className="mr-2" />
          Critic
        </label>
      </fieldset>
      {form.role === "MEMBER" ? (
        <>
          <label className="mt-4 block text-sm" htmlFor="genre">Favorite genre</label>
          <input id="genre" value={form.favoriteGenre} placeholder="Science fiction" onChange={(event) => set("favoriteGenre", event.target.value)} className={field} />
        </>
      ) : (
        <>
          <label className="mt-4 block text-sm" htmlFor="outlet">Publication</label>
          <input id="outlet" value={form.outlet} placeholder="Campus paper" onChange={(event) => set("outlet", event.target.value)} className={field} />
        </>
      )}
      {error ? <p className="mt-3 text-sm text-[#9c2f2f]">{error}</p> : null}
      <button type="submit" className="mt-4 rounded bg-[#9c2f2f] px-4 py-2 text-white">
        Create account
      </button>
    </form>
  );
}
