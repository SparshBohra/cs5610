const RENDER_SERVER = "https://cs5610-hpnh.onrender.com";
const PREVIOUS_SERVER = "https://kambaz-a5.onrender.com";

export function apiBase() {
  const configured = process.env.NEXT_PUBLIC_HTTP_SERVER?.replace(/\/$/, "");
  if (configured && configured.startsWith("http") && configured !== PREVIOUS_SERVER) {
    return configured;
  }
  return RENDER_SERVER;
}

export async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(data.message || "Request failed");
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function money(price: number | null | undefined, currency = "USD") {
  if (price === null || price === undefined) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(price);
}

export function when(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
