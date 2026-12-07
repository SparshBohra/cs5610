import { deleteModule, updateModule } from "@/lib/kambazDb";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  return Response.json(updateModule(id, body) ?? {});
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  deleteModule(id);
  return new Response(null, { status: 200 });
}
