import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; email?: string; password?: string };
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12) {
      return NextResponse.json({ error: "Enter a valid name and email, and use a password with at least 12 characters." }, { status: 400 });
    }
    if (name.length > 100 || email.length > 254 || password.length > 200) {
      return NextResponse.json({ error: "One or more fields are too long." }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: "MEMBER" },
      select: { id: true, email: true, role: true }
    });
    await createSession(user);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Member registration failed:", error);
    return NextResponse.json({ error: "We could not create your account. Please try again." }, { status: 500 });
  }
}
