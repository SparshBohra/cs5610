import { createModule, modulesForCourse } from "@/lib/kambazDb";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await params;
  return Response.json(modulesForCourse(courseId));
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await params;
  const body = await req.json();
  return Response.json(createModule(courseId, body));
}
