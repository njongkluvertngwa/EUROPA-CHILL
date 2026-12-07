import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  normalizeCameroonPhone,
  sanitizeInput,
} from "@/lib/security";
import { proxyToPythonBackend } from "@/lib/pythonProxy";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed, retryAfterSec } = checkRateLimit(`reservations:${ip}`, 10, 60_000);
  if (!allowed) {
    return NextResponse.json(
      { message: "Too many reservation requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const fullName = sanitizeInput(body.fullName, 100);
    const phone = normalizeCameroonPhone(String(body.phone || ""));

    if (!fullName || !phone) {
      return NextResponse.json({ message: "Valid name and Cameroon phone number required." }, { status: 400 });
    }

    const pyRes = await proxyToPythonBackend("/reservations", {
      method: "POST",
      body: JSON.stringify({
        full_name: fullName,
        phone,
        email: sanitizeInput(body.email, 120),
        date: sanitizeInput(body.date, 20),
        time: sanitizeInput(body.time, 60),
        guests: Number(body.guests) || 2,
        seating_zone: sanitizeInput(body.seatingZone, 64),
        occasion: sanitizeInput(body.occasion, 80),
        special_requests: sanitizeInput(body.specialRequests, 300),
      }),
    });

    const data = await pyRes.json().catch(() => ({}));
    if (!pyRes.ok) {
      return NextResponse.json({ message: data.detail || "Reservation failed." }, { status: pyRes.status });
    }
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Reservation service unavailable." }, { status: 503 });
  }
}
