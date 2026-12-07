import { todos } from "@/lib/lab5";

export function GET(req: Request) {
  const completed = new URL(req.url).searchParams.get("completed");
  if (completed === null) return Response.json(todos);
  const want = completed === "true";
  return Response.json(todos.filter((todo) => todo.completed === want));
}
