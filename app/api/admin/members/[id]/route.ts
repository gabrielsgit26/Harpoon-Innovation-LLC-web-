import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json() as { name?: string; email?: string; password?: string; isActive?: boolean };
    const data: { name?: string; email?: string; passwordHash?: string; isActive?: boolean } = {};
    if (typeof body.name === "string") {
      const name = body.name.trim();
      if (!name || name.length > 100) return NextResponse.json({ error: "Name must be 1–100 characters." }, { status: 400 });
      data.name = name;
    }
    if (typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
      data.email = email;
    }
    if (typeof body.password === "string" && body.password) {
      if (body.password.length < 12 || body.password.length > 200) return NextResponse.json({ error: "Password must be at least 12 characters." }, { status: 400 });
      data.passwordHash = await bcrypt.hash(body.password, 12);
    }
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (!Object.keys(data).length) return NextResponse.json({ error: "No changes supplied." }, { status: 400 });
    const member = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, isActive: true, createdAt: true, updatedAt: true }
    });
    return NextResponse.json({ member });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "That email address is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not update this member." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target || target.role !== "MEMBER") return NextResponse.json({ error: "Member not found." }, { status: 404 });
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
