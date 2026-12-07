import { labModule } from "@/lib/lab5";

export function GET() {
  return Response.json(labModule.name);
}
