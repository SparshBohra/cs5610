const RENDER_SERVER = "https://kambaz-a5.onrender.com";

// Lab links go to the Node server. Set NEXT_PUBLIC_HTTP_SERVER on the
// a6 Vercel deploy to the new Render URL. Until then this stays on A5.
export async function serverUrl() {
  const configured = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (configured && configured.startsWith("https://")) return configured;
  return RENDER_SERVER;
}
