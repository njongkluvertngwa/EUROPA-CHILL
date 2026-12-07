import { NextRequest, NextResponse } from "next/server";
import { proxyToPythonBackend } from "@/lib/pythonProxy";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("europa_admin_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const pyRes = await proxyToPythonBackend("/admin/dashboard", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await pyRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: pyRes.status });
  } catch {
    return NextResponse.json({ message: "Backend unavailable." }, { status: 503 });
  }
}
