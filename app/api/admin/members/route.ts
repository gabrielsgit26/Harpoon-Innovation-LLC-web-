import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const members = await prisma.user.findMany({
    where: { role: "MEMBER" },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, isActive: true, createdAt: true, updatedAt: true }
  });
  return NextResponse.json({ members });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const body = await request.json() as { name?: string; email?: string; password?: string };
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";
    if (!name || name.length > 100 || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200) {
      return NextResponse.json({ error: "Enter a valid name, email, and password of at least 12 characters." }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const member = await prisma.user.create({
      data: { name, email, passwordHash, role: "MEMBER" },
      select: { id: true, name: true, email: true, isActive: true, createdAt: true }
    });
    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "A member with this email already exists." }, { status: 409 });
    }
    console.error("Admin member creation failed:", error);
    return NextResponse.json({ error: "Could not create member." }, { status: 500 });
  }
}
