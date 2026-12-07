const RENDER_SERVER = "https://cs5610-hpnh.onrender.com";

// Lab links go to the A6 Node server. NEXT_PUBLIC_HTTP_SERVER overrides this.
export async function serverUrl() {
  const configured = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (configured && configured.startsWith("https://")) return configured;
  return RENDER_SERVER;
}
