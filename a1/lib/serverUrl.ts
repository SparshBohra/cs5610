const RENDER_SERVER = "https://cs5610-hpnh.onrender.com";
const PREVIOUS_SERVER = "https://kambaz-a5.onrender.com";

// Lab links go to the A6 server. An old A5 value in Vercel is ignored.
export async function serverUrl() {
  const configured = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (
    configured &&
    configured.startsWith("https://") &&
    configured !== PREVIOUS_SERVER
  ) {
    return configured;
  }
  return RENDER_SERVER;
}
