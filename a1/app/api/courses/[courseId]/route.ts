import { deleteCourse, updateCourse } from "@/lib/kambazDb";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await params;
  const body = await req.json();
  return Response.json(updateCourse(courseId, body) ?? {});
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await params;
  deleteCourse(courseId);
  return new Response(null, { status: 200 });
}
