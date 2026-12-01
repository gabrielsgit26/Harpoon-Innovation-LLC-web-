import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const body = await request.json() as { status?: string };
  if (!["PENDING", "APPROVED", "REJECTED"].includes(body.status ?? "")) {
    return NextResponse.json({ error: "Invalid review status." }, { status: 400 });
  }
  try {
    const review = await prisma.review.update({ where: { id }, data: { status: body.status as "PENDING" | "APPROVED" | "REJECTED" } });
    return NextResponse.json({ review });
  } catch {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }
}
