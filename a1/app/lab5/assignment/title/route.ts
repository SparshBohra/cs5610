import { assignment } from "@/lib/lab5";

export function GET() {
  return Response.json(assignment.title);
}
