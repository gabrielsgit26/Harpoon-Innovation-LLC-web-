import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const [members, activeMembers, pendingReviews, approvedReviews, recentMembers, recentReviews] = await Promise.all([
    prisma.user.count({ where: { role: "MEMBER" } }),
    prisma.user.count({ where: { role: "MEMBER", isActive: true } }),
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.review.count({ where: { status: "APPROVED" } }),
    prisma.user.findMany({ where: { role: "MEMBER" }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, email: true, isActive: true, createdAt: true } }),
    prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, rating: true, status: true, createdAt: true } })
  ]);
  return NextResponse.json({ stats: { members, activeMembers, pendingReviews, approvedReviews }, recentMembers, recentReviews });
}
