import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const reviews = await prisma.review.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, name: true, role: true, rating: true, message: true, createdAt: true }
    });
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Public reviews lookup failed:", error);
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; role?: string; rating?: number; message?: string };
    const name = body.name?.trim();
    const role = body.role?.trim() || "";
    const message = body.message?.trim();
    const rating = Number(body.rating);

    if (!name || name.length > 100 || role.length > 140 || !Number.isInteger(rating) || rating < 1 || rating > 5 || !message || message.length < 12 || message.length > 3000) {
      return NextResponse.json({ error: "Please check your name, rating, and review. Reviews must be 12–3,000 characters." }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: { name, role, rating, message, status: "PENDING" },
      select: { id: true }
    });
    return NextResponse.json({ ok: true, reviewId: review.id, message: "Thank you. Your review has been submitted and is awaiting approval." }, { status: 201 });
  } catch (error) {
    console.error("Review submission failed:", error);
    return NextResponse.json({ error: "We could not submit your review. Please try again." }, { status: 500 });
  }
}
