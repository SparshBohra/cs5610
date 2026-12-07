const RENDER_SERVER = "https://kambaz-a5.onrender.com";

// Kambaz calls the Node server. Set NEXT_PUBLIC_HTTP_SERVER to the A6
// Render URL on that Vercel branch. Localhost still uses port 4000.
export function apiBase() {
  const env = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (env && env.startsWith("http")) return env;
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    return "http://localhost:4000";
  }
  return RENDER_SERVER;
}
