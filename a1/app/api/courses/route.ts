import { createCourse, listCourses } from "@/lib/kambazDb";

export function GET() {
  return Response.json(listCourses());
}

export async function POST(req: Request) {
  const body = await req.json();
  return Response.json(createCourse(body));
}
