import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  isValidRefCode,
  normalizeCameroonPhone,
  sanitizeInput,
} from "@/lib/security";
import { proxyToPythonBackend } from "@/lib/pythonProxy";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const { allowed, retryAfterSec } =   checkRateLimit(`sandbox_payment_init:${ip}`, 10, 60_000);
  if (!allowed) {
    return NextResponse.json(
      { message: "Too many payment attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const customerName = sanitizeInput(body.customerName, 100);
    const phone = normalizeCameroonPhone(String(body.customerPhone || ""));
    const provider = body.provider === "ORANGE" ? "ORANGE" : "MTN";
    const orderRef = body.orderRef ? String(body.orderRef) : undefined;

    if (!customerName || customerName.length < 2) {
      return NextResponse.json({ message: "Valid customer name is required." }, { status: 400 });
    }
    if (!phone) {
      return NextResponse.json({ message: "Valid 9-digit Cameroon mobile number is required." }, { status: 400 });
    }
    if (orderRef && !isValidRefCode(orderRef)) {
      return NextResponse.json({ message: "Invalid order reference." }, { status: 400 });
    }

    const pyPayload = {
      order_ref: orderRef,
      customer_name: customerName,
      customer_phone: phone,
      provider,
      items: Array.isArray(body.items) ? body.items : undefined,
      fulfillment_type: body.fulfillmentType || "dine-in-preorder",
      delivery_neighborhood: sanitizeInput(body.deliveryNeighborhood, 100),
    };

    const pyRes = await proxyToPythonBackend("/payments/sandbox/initiate", {
      method: "POST",
      body: JSON.stringify(pyPayload),
    });

    const data = await pyRes.json().catch(() => ({}));
    if (!pyRes.ok) {
      return NextResponse.json(
        { message: data.detail || "Unable to initiate payment." },
        { status: pyRes.status }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: "Payment gateway service unavailable." },
      { status: 503 }
    );
  }
}
