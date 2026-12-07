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
  const { allowed, retryAfterSec } = checkRateLimit(`orders:${ip}`, 15, 60_000);
  if (!allowed) {
    return NextResponse.json(
      { message: "Too many order requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const customerName = sanitizeInput(body.customerName, 100);
    const phone = normalizeCameroonPhone(String(body.customerPhone || ""));

    if (!customerName || !phone || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ message: "Invalid order details." }, { status: 400 });
    }

    const pyRes = await proxyToPythonBackend("/orders", {
      method: "POST",
      body: JSON.stringify({
        customer_name: customerName,
        customer_phone: phone,
        fulfillment_type: body.fulfillmentType,
        arrival_time: sanitizeInput(body.arrivalTime, 64),
        preferred_zone: sanitizeInput(body.preferredZone, 80),
        delivery_neighborhood: sanitizeInput(body.deliveryNeighborhood, 100),
        delivery_address: sanitizeInput(body.deliveryAddress, 200),
        payment_method: sanitizeInput(body.paymentMethod, 80),
        order_notes: sanitizeInput(body.orderNotes, 300),
        items: body.items.map((it: { item_id: string; quantity: number; selected_options?: Record<string, string>; special_instructions?: string }) => ({
          item_id: sanitizeInput(it.item_id, 64),
          quantity: Number(it.quantity),
          selected_options: it.selected_options || {},
          special_instructions: sanitizeInput(it.special_instructions, 200),
        })),
      }),
    });

    const data = await pyRes.json().catch(() => ({}));
    if (!pyRes.ok) {
      return NextResponse.json({ message: data.detail || "Order rejected." }, { status: pyRes.status });
    }
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Order service unavailable." }, { status: 503 });
  }
}
