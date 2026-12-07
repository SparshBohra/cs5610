import { todos } from "@/lib/lab5";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const todo = todos.find((item) => String(item.id) === id);
  if (!todo) return new Response("Todo not found", { status: 404 });
  return Response.json(todo);
}
