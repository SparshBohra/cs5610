import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ a: string; b: string }> },
) {
  const { a, b } = await params;
  return new NextResponse(String(Number(a) + Number(b)));
}
