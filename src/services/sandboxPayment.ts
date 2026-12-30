/**
 * SANDBOX MOBILE MONEY PAYMENT CLIENT
 *
 * Calls the Next.js proxy for simulated MTN MoMo and Orange Money payments.
 * No real money or provider credentials are involved.
 */

export interface SandboxOrderItemPayload {
  item_id: string;
  quantity: number;
  selected_options?: Record<string, string>;
  special_instructions?: string;
}

export interface SandboxInitiateRequest {
  orderRef?: string;
  customerName: string;
  customerPhone: string;
  provider: "MTN" | "ORANGE";
  items?: SandboxOrderItemPayload[];
  fulfillmentType?: "dine-in-preorder" | "takeaway" | "delivery";
  deliveryNeighborhood?: string;
}

export interface SandboxInitiateResponse {
  link: string;
  transId: string;
  orderRef?: string;
  amount?: number;
  message?: string;
  status: "CREATED" | "SUCCESSFUL" | "FAILED" | "PENDING";
  isSimulation?: boolean;
}

export async function initiateSandboxPayment(
  req: SandboxInitiateRequest
): Promise<SandboxInitiateResponse> {
  const res = await fetch("/api/payments/sandbox/initiate", {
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
