import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  sanitizeInput,
} from "@/lib/security";
import { proxyToPythonBackend } from "@/lib/pythonProxy";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed, retryAfterSec } = checkRateLimit(`auth_login:${ip}`, 5, 15 * 60_000);
  if (!allowed) {
    return NextResponse.json(
      { message: "Too many login attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const username = sanitizeInput(body.username, 64);
    const password = String(body.password || "");

    if (!username || password.length < 8) {
      return NextResponse.json({ message: "Invalid credentials." }, { status: 400 });
    }

    const pyRes = await proxyToPythonBackend("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    const data = await pyRes.json().catch(() => ({}));
    if (!pyRes.ok || !data.access_token) {
      return NextResponse.json(
        { message: data.detail || "Invalid credentials." },
        { status: pyRes.status === 423 ? 423 : 401 }
      );
    }

    const response = NextResponse.json({ user: data.user });
    response.cookies.set("europa_admin_token", data.access_token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 hours
    });
    return response;
  } catch {
    return NextResponse.json({ message: "Authentication service unavailable." }, { status: 503 });
  }
}
