import { headers } from "next/headers";

// Where Lab 5 links should point. Use the deployed Node server when it is set,
// otherwise the same host that is serving this page.
export async function serverUrl() {
  const configured = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
