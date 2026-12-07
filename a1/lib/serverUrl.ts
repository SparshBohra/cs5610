const RENDER_SERVER = "https://kambaz-a5.onrender.com";

// Lab 5 links go to the Node server. The Vercel variable wins when it is set.
export async function serverUrl() {
  const configured = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (configured && configured.startsWith("https://")) return configured;
  return RENDER_SERVER;
}
