const RENDER_SERVER = "https://cs5610-hpnh.onrender.com";
const PREVIOUS_SERVER = "https://kambaz-a5.onrender.com";

// Kambaz calls the A6 Node server. Localhost still uses port 4000.
export function apiBase() {
  const env = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (env && env.startsWith("http") && env !== PREVIOUS_SERVER) return env;
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    return "http://localhost:4000";
  }
  return RENDER_SERVER;
}
