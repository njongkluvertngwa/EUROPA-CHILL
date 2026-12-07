import { SITE_CONFIG } from "@/config/siteConfig";
import { CartItem, PreOrderDetails, TableReservation } from "@/types";

/**
 * Format a number as FCFA currency string
 * e.g., 4500 => "4,500 FCFA"
 */
export function formatFCFA(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount) + " FCFA";
}

/**
 * Generate a clean, structured WhatsApp message URL for Table Reservations
 */
export function buildReservationWhatsAppUrl(reservation: TableReservation): string {
  const number = SITE_CONFIG.contact.whatsappNumber;
  const zoneName = SITE_CONFIG.zones.find(z => z.id === reservation.seatingZone)?.name || reservation.seatingZone;

  const text = `*🍾 NEW TABLE RESERVATION — EUROPA CHILL*
━━━━━━━━━━━━━━━━━━━━
*Guest Name:* ${reservation.fullName}
*Phone:* ${reservation.phone}
${reservation.email ? `*Email:* ${reservation.email}\n` : ""}*Date:* ${reservation.date}
*Time:* ${reservation.time} (24/7 Service)
*Party Size:* ${reservation.guests} ${reservation.guests === 1 ? "Guest" : "Guests"}
*Seating Zone:* ${zoneName}
*Occasion:* ${reservation.occasion}
${reservation.specialRequests ? `*Special Notes:* ${reservation.specialRequests}\n` : ""}━━━━━━━━━━━━━━━━━━━━
_Please confirm my reservation via WhatsApp. Thank you!_`;

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/**
 * Generate a clean, structured WhatsApp message URL for Pre-Orders & Delivery
 */
export function buildPreOrderWhatsAppUrl(
  cartItems: CartItem[],
  subtotal: number,
  deliveryFee: number,
  total: number,
  details: PreOrderDetails
): string {
  const number = SITE_CONFIG.contact.whatsappNumber;

  let fulfillmentTitle = "DINE-IN PRE-ORDER (ZERO WAIT)";
  if (details.fulfillmentType === "takeaway") fulfillmentTitle = "EXPRESS TAKEAWAY (AYA AVE PICKUP)";
  if (details.fulfillmentType === "delivery") fulfillmentTitle = "BUEA DOORSTEP DELIVERY";

  let itemsList = cartItems
    .map((item, idx) => {
      const optionsText = item.selectedOptions
        ? " (" + Object.entries(item.selectedOptions).map(([k, v]) => `${k}: ${v}`).join(", ") + ")"
        : "";
      const notes = item.specialInstructions ? ` [Note: ${item.specialInstructions}]` : "";
      return `${idx + 1}. *${item.quantity}x* ${item.item.name}${optionsText} — ${formatFCFA(item.item.price * item.quantity)}${notes}`;
    })
    .join("\n");

  let fulfillmentDetails = "";
  if (details.fulfillmentType === "dine-in-preorder") {
    fulfillmentDetails = `*Arrival Time:* ${details.arrivalTime || "Ready upon arrival"}
*Preferred Seating Zone:* ${details.preferredZone || "Any Available"}
*Party Size:* ${details.partySize || 2} Guests`;
  } else if (details.fulfillmentType === "delivery") {
    fulfillmentDetails = `*Neighborhood:* ${details.deliveryNeighborhood}
*Delivery Address:* ${details.deliveryAddress}
${details.deliveryNote ? `*Delivery Instructions:* ${details.deliveryNote}\n` : ""}*Est. Delivery Fee:* ${formatFCFA(deliveryFee)}`;
  } else {
    fulfillmentDetails = `*Pickup Location:* Aya Ave Main Counter (Opposite TFC Juice Bar)
*Estimated Ready In:* 20 - 30 mins`;
  }

  const text = `*⚡ NEW ORDER: ${fulfillmentTitle}*
*EUROPA CHILL • BUEA*
━━━━━━━━━━━━━━━━━━━━
*Customer:* ${details.customerName}
*Phone:* ${details.customerPhone}
*Payment Method:* ${details.paymentMethod}
━━━━━━━━━━━━━━━━━━━━
*ORDER SUMMARY:*
${itemsList}
━━━━━━━━━━━━━━━━━━━━
*Subtotal:* ${formatFCFA(subtotal)}
${details.fulfillmentType === "delivery" ? `*Delivery Fee:* ${formatFCFA(deliveryFee)}\n` : ""}*GRAND TOTAL:* ${formatFCFA(total)}
━━━━━━━━━━━━━━━━━━━━
*FULFILLMENT DETAILS:*
${fulfillmentDetails}
${details.orderNotes ? `\n*Kitchen Notes:* ${details.orderNotes}` : ""}
━━━━━━━━━━━━━━━━━━━━
_Order submitted via europachill.com_`;

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/**
 * Get current West Africa Time (WAT) info for Buea, Cameroon
 */
export function getBueaLocalTime() {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "Africa/Douala", // Cameroon timezone (UTC+1)
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };
  const timeString = new Intl.DateTimeFormat("en-US", options).format(now);
  const hour = parseInt(new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Douala", hour: "numeric", hour12: false }).format(now));

  let vibe = "Late-Night Lounge & Chill";
  let greeting = "Good Night";
  if (hour >= 5 && hour < 12) {
    vibe = "Morning Coffee & 24/7 Breakfast";
    greeting = "Good Morning";
  } else if (hour >= 12 && hour < 17) {
    vibe = "Lunch, Cool AC & Quiet Meetings";
    greeting = "Good Afternoon";
  } else if (hour >= 17 && hour < 22) {
    vibe = "Golden Hour Cocktails & Balcony Vibes";
    greeting = "Good Evening";
  }

  return { timeString, vibe, greeting, hour };
}

/**
 * Generate a unique confirmation code for bookings/orders
 */
export function generateReferenceCode(prefix = "EC"): string {
  const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
  const timestamp = Date.now().toString().slice(-4);
  return `${prefix}-${randomChars}-${timestamp}`;
}
