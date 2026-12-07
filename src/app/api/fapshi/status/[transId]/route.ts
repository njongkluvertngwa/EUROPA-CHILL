import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  isValidRefCode,
} from "@/lib/security";
import { proxyToPythonBackend } from "@/lib/pythonProxy";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ transId: string }> }
) {
  const ip = getClientIp(req.headers);
  const { allowed, retryAfterSec } = checkRateLimit(`fapshi_status:${ip}`, 15, 60_000);
  if (!allowed) {
    return NextResponse.json(
      { message: "Rate limit exceeded." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  const { transId } = await params;
  if (!isValidRefCode(transId)) {
    return NextResponse.json({ message: "Invalid transaction ID." }, { status: 400 });
  }

  try {
    const pyRes = await proxyToPythonBackend(
      `/payments/fapshi/status/${encodeURIComponent(transId)}`,
      { method: "GET" }
    );
    const data = await pyRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: pyRes.status });
  } catch {
    return NextResponse.json(
      { message: "Unable to verify payment status." },
      { status: 503 }
    );
  }
}
