import { NextResponse } from "next/server";

export const runtime = "nodejs";

type BookingPayload = {
  name?: string;
  email?: string;
  company?: string;
  topic?: string;
  date?: string;
  time?: string;
  details?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as BookingPayload;
    const name = body.name?.trim();
    const email = body.email?.trim();
    const topic = body.topic?.trim();

    if (!name || !email || !topic) {
      return NextResponse.json({ error: "Please provide your name, email, and meeting topic." }, { status: 400 });
    }

    if (name.length > 120 || email.length > 254 || topic.length > 160 ||
        (body.company?.length ?? 0) > 160 || (body.details?.length ?? 0) > 5000) {
      return NextResponse.json({ error: "One or more fields are too long." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!apiKey || !from) {
      return NextResponse.json(
        { error: "Booking email is not configured yet. Please email support@harpooninnovation.com directly." },
        { status: 503 }
      );
    }

    const lines = [
      "A new introductory call request was submitted on harpooninnovation.com.",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${body.company?.trim() || "Not provided"}`,
      `Topic: ${topic}`,
      `Preferred date: ${body.date || "To be discussed"}`,
      `Preferred time: ${body.time || "Flexible"}`,
      "",
      "Project details:",
      body.details?.trim() || "Not provided"
    ];

    const mailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: ["support@harpooninnovation.com"],
        reply_to: email,
        subject: `New call request: ${topic}`,
        text: lines.join("\n")
      })
    });

    if (!mailResponse.ok) {
      console.error("Booking email provider error:", await mailResponse.text());
      return NextResponse.json({ error: "We couldn't send your request right now. Please try again later." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Booking request error:", error);
    return NextResponse.json({ error: "Invalid request. Please check the form and try again." }, { status: 400 });
  }
}
