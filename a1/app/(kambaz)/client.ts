// base url for the node server. falls back to this site when no server is set.
export function apiBase() {
  const env = process.env.NEXT_PUBLIC_HTTP_SERVER;
  if (env) return env.replace(/\/$/, "");
  if (typeof window === "undefined") return "";
  return window.location.origin;
}
