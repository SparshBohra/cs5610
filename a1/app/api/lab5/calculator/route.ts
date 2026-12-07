import { calc } from "@/lib/lab5";

export function GET(req: Request) {
  const url = new URL(req.url);
  const a = Number(url.searchParams.get("a"));
  const b = Number(url.searchParams.get("b"));
  const operation = url.searchParams.get("operation") ?? "add";
  return Response.json(calc(operation, a, b));
}
