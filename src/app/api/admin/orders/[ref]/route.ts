import { NextRequest, NextResponse } from "next/server";
import { isValidRefCode } from "@/lib/security";
import { proxyToPythonBackend } from "@/lib/pythonProxy";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ ref: string }> }
) {
  const token = req.cookies.get("europa_admin_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { ref } = await params;
  if (!isValidRefCode(ref)) {
    return NextResponse.json({ message: "Invalid order reference." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const pyRes = await proxyToPythonBackend(`/admin/orders/${encodeURIComponent(ref)}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: body.status }),
    });
    const data = await pyRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: pyRes.status });
  } catch {
    return NextResponse.json({ message: "Backend unavailable." }, { status: 503 });
  }
}
