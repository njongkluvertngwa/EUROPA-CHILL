/**
 * FAPSHI PAYMENT GATEWAY CLIENT SERVICE
 *
 * Calls our Next.js server-side proxy (/api/fapshi/*), which forwards
 * securely to the Python FastAPI payment gateway (backend/payment_gateway.py).
 * No API keys or secrets exist in client-side code.
 */

export interface FapshiOrderItemPayload {
  item_id: string;
  quantity: number;
  selected_options?: Record<string, string>;
  special_instructions?: string;
}

export interface FapshiInitiateRequest {
  orderRef?: string;
  customerName: string;
  customerPhone: string;
  provider: "MTN" | "ORANGE";
  items?: FapshiOrderItemPayload[];
  fulfillmentType?: "dine-in-preorder" | "takeaway" | "delivery";
  deliveryNeighborhood?: string;
}

export interface FapshiInitiateResponse {
  link: string;
  transId: string;
  orderRef?: string;
  amount?: number;
  message?: string;
  status: "CREATED" | "SUCCESSFUL" | "FAILED" | "PENDING";
  isSimulation?: boolean;
}

export interface FapshiStatusResponse {
  transId: string;
  status: "SUCCESSFUL" | "FAILED" | "PENDING" | "EXPIRED" | "NOT_FOUND";
  amount: number;
  financialTransId?: string;
}

export async function initiateFapshiPayment(
  req: FapshiInitiateRequest
): Promise<FapshiInitiateResponse> {
  const res = await fetch("/api/fapshi/initiate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.message || `Payment initialization failed (${res.status})`);
  }

  return await res.json();
}

export async function checkFapshiStatus(
  transId: string
): Promise<FapshiStatusResponse> {
  const res = await fetch(`/api/fapshi/status/${encodeURIComponent(transId)}`);
  if (!res.ok) {
    return { transId, status: "PENDING", amount: 0 };
  }
  return await res.json();
}
