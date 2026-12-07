"use client";

import React, { useState } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { formatFCFA, buildPreOrderWhatsAppUrl, generateReferenceCode } from "@/utils/helpers";
import { sanitizeInput, normalizeCameroonPhone } from "@/lib/security";
import { FulfillmentType, PreOrderDetails } from "@/types";
import { FapshiPaymentModal } from "@/components/FapshiPaymentModal";
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Send, 
  Clock, 
  MapPin, 
  Smartphone, 
  CheckCircle2, 
  Zap,
  ShieldCheck,
  CreditCard,
  Lock,
  ArrowRight
} from "lucide-react";

export const PreOrderDrawer: React.FC = () => {
  const { 
    items, 
    removeItem, 
    updateQuantity, 
    clearCart, 
    subtotal, 
    totalItems, 
    isDrawerOpen, 
    setIsDrawerOpen,
    fulfillmentType,
    setFulfillmentType
  } = useCart();

  // Form states
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [arrivalTime, setArrivalTime] = useState("Arriving in 25 minutes");
  const [preferredZone, setPreferredZone] = useState("The Main Mirror Lounge");
  const [partySize, setPartySize] = useState(2);
  const [deliveryNeighborhood, setDeliveryNeighborhood] = useState(SITE_CONFIG.deliveryNeighborhoods[0].name);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("MTN Mobile Money (Fapshi Gateway)");
  const [orderNotes, setOrderNotes] = useState("");
  
  // Fapshi Payment Modal state
  const [isFapshiModalOpen, setIsFapshiModalOpen] = useState(false);
  const [currentOrderRef, setCurrentOrderRef] = useState("");

  // Submitted confirmation state
  const [confirmedOrder, setConfirmedOrder] = useState<{
    referenceCode: string;
    whatsAppUrl: string;
    total: number;
    paymentStatus?: string;
  } | null>(null);

  if (!isDrawerOpen) return null;

  // Selected neighborhood delivery fee
  const currentNeighborhoodObj = SITE_CONFIG.deliveryNeighborhoods.find(
    (n) => n.name === deliveryNeighborhood
  );
  const deliveryFee = fulfillmentType === "delivery" ? (currentNeighborhoodObj?.fee || 500) : 0;
  const grandTotal = subtotal + deliveryFee;

  const isFapshiSelected = paymentMethod.includes("Fapshi");

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeInput(customerName, 100);
    const safePhone = normalizeCameroonPhone(customerPhone);
    if (!safeName || !safePhone) {
      alert("Please provide your Name and a valid 9-digit Cameroon WhatsApp phone number.");
      return;
    }

    const safeAddress = sanitizeInput(deliveryAddress, 200);
    if (fulfillmentType === "delivery" && !safeAddress) {
      alert("Please specify your delivery address or landmark in Buea.");
      return;
    }

    // Persist order to Python SQLite backend & get authoritative reference code
    let orderRef = generateReferenceCode("EC-ORD");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: safeName,
          customerPhone: safePhone,
          fulfillmentType,
          arrivalTime: sanitizeInput(arrivalTime, 64),
          preferredZone: sanitizeInput(preferredZone, 80),
          deliveryNeighborhood: sanitizeInput(deliveryNeighborhood, 100),
          deliveryAddress: safeAddress,
          paymentMethod: sanitizeInput(paymentMethod, 80),
          orderNotes: sanitizeInput(orderNotes, 300),
          items: items.map((ci) => ({
            item_id: ci.item.id,
            quantity: ci.quantity,
            selected_options: ci.selectedOptions,
            special_instructions: sanitizeInput(ci.specialInstructions, 200),
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.reference_code) orderRef = data.reference_code;
      }
    } catch {
      // Proceed gracefully with generated ref if offline
    }

    setCurrentOrderRef(orderRef);

    // If Fapshi MoMo/Orange Money is selected, open Fapshi USSD modal first!
    if (isFapshiSelected) {
      setIsFapshiModalOpen(true);
      return;
    }

    // Otherwise, dispatch to WhatsApp Concierge directly
    const details: PreOrderDetails = {
      fulfillmentType,
      customerName: safeName,
      customerPhone: safePhone,
      arrivalTime: sanitizeInput(arrivalTime, 64),
      preferredZone: sanitizeInput(preferredZone, 80),
      partySize,
      deliveryNeighborhood: sanitizeInput(deliveryNeighborhood, 100),
      deliveryAddress: safeAddress,
      deliveryNote: sanitizeInput(deliveryNote, 200),
      paymentMethod: sanitizeInput(paymentMethod, 80),
      orderNotes: sanitizeInput(orderNotes, 300),
    };

    const whatsAppUrl = buildPreOrderWhatsAppUrl(items, subtotal, deliveryFee, grandTotal, details);

    setConfirmedOrder({
      referenceCode: orderRef,
      whatsAppUrl,
      total: grandTotal,
      paymentStatus: "Pending Cash/POS at Table or Delivery",
    });

    window.open(whatsAppUrl, "_blank");
  };

  const handleFapshiSuccess = (details: { transId: string; medium: string; phone: string }) => {
    setIsFapshiModalOpen(false);

    const orderDetails: PreOrderDetails = {
      fulfillmentType,
      customerName,
      customerPhone,
      arrivalTime,
      preferredZone,
      partySize,
      deliveryNeighborhood,
      deliveryAddress,
      deliveryNote,
      paymentMethod: `Paid Online via ${details.medium} (Fapshi: ${details.transId})`,
      orderNotes: `${orderNotes ? orderNotes + " | " : ""}PAID ONLINE (Fapshi Trans: ${details.transId})`,
    };

    const whatsAppUrl = buildPreOrderWhatsAppUrl(items, subtotal, deliveryFee, grandTotal, orderDetails);

    setConfirmedOrder({
      referenceCode: currentOrderRef || generateReferenceCode("EC-ORD"),
      whatsAppUrl,
      total: grandTotal,
      paymentStatus: `Verified Paid via ${details.medium} (${details.transId})`,
    });
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-obsidian-950/85 backdrop-blur-xl animate-in fade-in duration-200">
        <div className="absolute inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
          <div className="w-screen max-w-xl bg-gradient-to-b from-obsidian-900 to-obsidian-950 border-l border-white/10 text-ivory flex flex-col shadow-2xl">
            
            {/* HEADER */}
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-obsidian-950/60 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/15 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-ice-200" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-ivory">Pre-Order & Delivery</h2>
                  <p className="text-[11px] text-ice-400">Aya Ave Kitchen • {totalItems} items selected</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  setConfirmedOrder(null);
                }}
                className="p-2 rounded-full text-ice-400 hover:text-ivory hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* CONFIRMATION SCREEN */}
            {confirmedOrder ? (
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-emeraldSage-500/15 border border-emeraldSage-400/30 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-emeraldSage-400" />
                </div>
                <span className="text-[10px] font-bold text-ice-300 uppercase tracking-widest">
                  Order Dispatched to Kitchen
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1 mb-2">
                  We're Firing Up the Grills!
                </h3>
                <p className="text-xs text-ice-400 max-w-sm mb-6 font-light">
                  Your meal order has been formatted for staff on Aya Ave. Our kitchen starts grilling so your food is hot the minute you arrive.
                </p>

                {/* Order Tracking Card */}
                <div className="w-full rounded-2xl bg-white/[0.02] border border-white/10 p-5 mb-6 text-left">
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/10 text-xs">
                    <span className="text-ice-400">Reference Code</span>
                    <span className="font-mono font-bold text-champagne-400">{confirmedOrder.referenceCode}</span>
                  </div>
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/10 text-xs">
                    <span className="text-ice-400">Payment Status</span>
                    <span className="text-emeraldSage-400 font-semibold">{confirmedOrder.paymentStatus}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ice-400">Total Amount</span>
                    <span className="font-serif text-lg font-bold text-ivory">{formatFCFA(confirmedOrder.total)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full flex flex-col gap-2.5">
                  <a
                    href={confirmedOrder.whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emeraldSage-500 to-emeraldSage-600 hover:from-emeraldSage-400 text-ivory font-bold text-xs flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                    <span>Open WhatsApp Confirmation</span>
                  </a>
                  <button
                    onClick={() => {
                      clearCart();
                      setConfirmedOrder(null);
                      setIsDrawerOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-ice-400 hover:text-ivory"
                  >
                    Done / Close Drawer
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              /* EMPTY CART */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8 text-ice-400/40" />
                </div>
                <h3 className="font-serif text-xl font-bold text-ivory mb-2">Your Tray is Empty</h3>
                <p className="text-xs text-ice-400 max-w-xs mb-6 font-light">
                  Select our golden fried plantains, glazed wings, coastal shrimp stew, or craft cocktails to begin.
                </p>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-ivory border border-white/20 font-semibold text-xs transition-all"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              /* ACTIVE CART FORM */
              <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
                
                {/* 1. FULFILLMENT MODE SELECTOR */}
                <div>
                  <label className="block text-xs font-semibold text-ice-300 uppercase tracking-wider mb-2">
                    1. Fulfillment Mode
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType("dine-in-preorder")}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                        fulfillmentType === "dine-in-preorder"
                          ? "bg-white/[0.08] border-champagne-400 text-ivory font-semibold shadow-sm"
                          : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                      }`}
                    >
                      <Zap className="w-4 h-4 text-champagne-400" />
                      <span className="text-[11px] leading-tight">Dine-In Pre-Order</span>
                      <span className="text-[9px] text-emeraldSage-400 font-bold">Zero Wait Time</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFulfillmentType("takeaway")}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                        fulfillmentType === "takeaway"
                          ? "bg-white/[0.08] border-champagne-400 text-ivory font-semibold shadow-sm"
                          : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                      }`}
                    >
                      <Clock className="w-4 h-4 text-ice-300" />
                      <span className="text-[11px] leading-tight">Express Pickup</span>
                      <span className="text-[9px] text-ice-400">Aya Ave Window</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFulfillmentType("delivery")}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                        fulfillmentType === "delivery"
                          ? "bg-white/[0.08] border-champagne-400 text-ivory font-semibold shadow-sm"
                          : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                      }`}
                    >
                      <MapPin className="w-4 h-4 text-ice-300" />
                      <span className="text-[11px] leading-tight">Buea Delivery</span>
                      <span className="text-[9px] text-ice-400">To Doorstep</span>
                    </button>
                  </div>
                </div>

                {/* DINE-IN OR DELIVERY OPTIONS */}
                {fulfillmentType === "dine-in-preorder" && (
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                    <span className="text-[11px] font-semibold text-champagne-400 block">
                      Kitchen starts cooking so your food is hot the minute you walk in
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase text-ice-400 mb-1">Estimated Arrival</label>
                        <select
                          value={arrivalTime}
                          onChange={(e) => setArrivalTime(e.target.value)}
                          className="w-full p-2.5 rounded-lg bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none"
                        >
                          <option value="Arriving in 15 minutes">Arriving in 15 mins</option>
                          <option value="Arriving in 25 minutes">Arriving in 25 mins</option>
                          <option value="Arriving in 40 minutes">Arriving in 40 mins</option>
                          <option value="Arriving in 1 hour">Arriving in 1 hour</option>
                          <option value="Already seated at table">Already Seated at Table</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-ice-400 mb-1">Seating Zone</label>
                        <select
                          value={preferredZone}
                          onChange={(e) => setPreferredZone(e.target.value)}
                          className="w-full p-2.5 rounded-lg bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none"
                        >
                          <option value="The Main Air-Conditioned Mirror Lounge">The Main Mirror Lounge</option>
                          <option value="The Intimate Upstairs Loft">The Intimate Upstairs Loft</option>
                          <option value="The Open-Air Aya Ave Balcony">The Open-Air Balcony</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {fulfillmentType === "delivery" && (
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                    <span className="text-[11px] font-semibold text-champagne-400 block">
                      Doorstep delivery across Buea
                    </span>
                    <div>
                      <label className="block text-[10px] uppercase text-ice-400 mb-1">Select Neighborhood</label>
                      <select
                        value={deliveryNeighborhood}
                        onChange={(e) => setDeliveryNeighborhood(e.target.value)}
                        className="w-full p-2.5 rounded-lg bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none"
                      >
                        {SITE_CONFIG.deliveryNeighborhoods.map((n) => (
                          <option key={n.id} value={n.name}>
                            {n.name} — Fee: {formatFCFA(n.fee)} ({n.estTime})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase text-ice-400 mb-1">Delivery Address / Landmark</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Opposite Flash Hostel, 2nd gate, Sandpit"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full p-2.5 rounded-lg bg-obsidian-850 border border-white/10 text-xs text-ivory placeholder-ice-400/40 focus:outline-none focus:border-champagne-400"
                      />
                    </div>
                  </div>
                )}

                {/* 2. ORDER ITEMS LIST */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-ice-300 uppercase tracking-wider">
                      2. Selected Items
                    </label>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-[11px] text-red-400/80 hover:text-red-300 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear Tray</span>
                    </button>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {items.map((ci) => (
                      <div
                        key={ci.item.id}
                        className="p-3 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-ivory">{ci.item.name}</h4>
                          {ci.selectedOptions && Object.keys(ci.selectedOptions).length > 0 && (
                            <p className="text-[10px] text-champagne-400/80">
                              {Object.entries(ci.selectedOptions).map(([k, v]) => `${k}: ${v}`).join(" • ")}
                            </p>
                          )}
                          <span className="text-ice-300 font-medium">
                            {formatFCFA(ci.item.price * ci.quantity)}
                          </span>
                        </div>

                        {/* Quantity Control */}
                        <div className="flex items-center gap-2 bg-obsidian-850 rounded-lg p-1 border border-white/10">
                          <button
                            type="button"
                            onClick={() => updateQuantity(ci.item.id, ci.quantity - 1)}
                            className="p-1 text-ice-400 hover:text-ivory"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center font-bold text-xs">{ci.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(ci.item.id, ci.quantity + 1)}
                            className="p-1 text-ice-400 hover:text-ivory"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(ci.item.id)}
                          className="p-1 text-ice-400 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. CUSTOMER CONTACT */}
                <div>
                  <label className="block text-xs font-semibold text-ice-300 uppercase tracking-wider mb-2">
                    3. Contact Details
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full p-3 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory placeholder-ice-400/40 focus:outline-none focus:border-champagne-400"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp Phone (e.g. 67XXXXXXX)"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full p-3 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory placeholder-ice-400/40 focus:outline-none focus:border-champagne-400"
                    />
                  </div>
                </div>

                {/* 4. PAYMENT METHOD — FAPSHI MOMO / ORANGE MONEY HIGHLIGHTED */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-ice-300 uppercase tracking-wider">
                      4. Payment Gateway & Options
                    </label>
                    <span className="text-[10px] text-emeraldSage-400 flex items-center gap-1 font-medium">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Fapshi Protected</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SITE_CONFIG.paymentMethods.map((pm) => (
                      <div
                        key={pm.id}
                        onClick={() => setPaymentMethod(pm.name)}
                        className={`cursor-pointer p-3 rounded-xl border text-xs transition-all relative ${
                          paymentMethod === pm.name
                            ? "bg-white/[0.08] border-champagne-400 text-ivory font-medium shadow-sm"
                            : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{pm.name}</span>
                          {pm.isOnlineGateway && (
                            <span className="px-1.5 py-0.5 rounded bg-emeraldSage-500/20 text-emeraldSage-400 text-[9px] font-bold">
                              Direct USSD
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-ice-400 block mt-0.5">{pm.badge}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TOTAL SUMMARY & CHECKOUT BUTTON */}
                <div className="pt-4 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs text-ice-400">
                    <span>Subtotal</span>
                    <span>{formatFCFA(subtotal)}</span>
                  </div>
                  {fulfillmentType === "delivery" && (
                    <div className="flex items-center justify-between text-xs text-ice-400">
                      <span>Delivery Fee ({deliveryNeighborhood})</span>
                      <span>{formatFCFA(deliveryFee)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-base font-bold text-ivory pt-2 border-t border-white/10">
                    <span>Total Amount</span>
                    <span className="font-serif text-xl text-ivory">{formatFCFA(grandTotal)}</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-3 py-3.5 rounded-xl bg-gradient-to-r from-emeraldSage-500 to-emeraldSage-600 hover:from-emeraldSage-400 text-ivory font-bold text-sm tracking-wide shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    {isFapshiSelected ? (
                      <>
                        <Zap className="w-4 h-4 text-momo" />
                        <span>Pay {formatFCFA(grandTotal)} via MoMo / Orange Money</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Order to Aya Ave Concierge</span>
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-center text-ice-400/80 mt-1">
                    {isFapshiSelected
                      ? "Direct mobile USSD push via Fapshi gateway. Instant verification."
                      : "Pay on arrival at your table or on delivery."}
                  </p>
                </div>

              </form>
            )}

          </div>
        </div>
      </div>

      {/* FAPSHI PAYMENT MODAL */}
      <FapshiPaymentModal
        isOpen={isFapshiModalOpen}
        onClose={() => setIsFapshiModalOpen(false)}
        amount={grandTotal}
        customerName={customerName}
        customerPhone={customerPhone}
        orderReference={currentOrderRef || generateReferenceCode("EC-ORD")}
        items={items.map((ci) => ({
          item_id: ci.item.id,
          quantity: ci.quantity,
          selected_options: ci.selectedOptions,
          special_instructions: ci.specialInstructions,
        }))}
        fulfillmentType={fulfillmentType}
        deliveryNeighborhood={deliveryNeighborhood}
        onPaymentSuccess={handleFapshiSuccess}
      />
    </>
  );
};
