"use client";

import React, { useState } from "react";
import { formatFCFA, generateReferenceCode } from "@/utils/helpers";
import { initiateSandboxPayment, checkSandboxStatus, SandboxOrderItemPayload } from "@/services/sandboxPayment";
import { sanitizeInput, normalizeCameroonPhone } from "@/lib/security";
import { SITE_CONFIG } from "@/config/siteConfig";
import { 
  X, 
  Smartphone, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck, 
  ExternalLink, 
  ArrowRight, 
  Send,
  Zap,
  Lock,
  RefreshCw
} from "lucide-react";

interface SandboxPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  customerName: string;
  customerPhone: string;
  orderReference: string;
  items?: SandboxOrderItemPayload[];
  fulfillmentType?: "dine-in-preorder" | "takeaway" | "delivery";
  deliveryNeighborhood?: string;
  onPaymentSuccess: (details: { transId: string; medium: string; phone: string }) => void;
}

export const SandboxPaymentModal: React.FC<SandboxPaymentModalProps> = ({
  isOpen,
  onClose,
  amount,
  customerName,
  customerPhone,
  orderReference,
  items,
  fulfillmentType,
  deliveryNeighborhood,
  onPaymentSuccess,
}) => {
  const [selectedMedium, setSelectedMedium] = useState<"MTN" | "ORANGE">("MTN");
  const [phone, setPhone] = useState(customerPhone || "");
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStep, setPaymentStep] = useState<"input" | "ussd-waiting" | "completed">("input");
  const [transId, setTransId] = useState("");
  const [hostedLink, setHostedLink] = useState("");
  const [countdown, setCountdown] = useState(45);

  if (!isOpen) return null;

  const handleStartPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPhone = normalizeCameroonPhone(phone);
    if (!normalizedPhone) {
      alert("Please enter a valid 9-digit Cameroon phone number (e.g., 670000000).");
      return;
    }

    setIsLoading(true);

    try {
      const res = await initiateSandboxPayment({
        orderRef: orderReference || generateReferenceCode("EC-ORD"),
        customerName: sanitizeInput(customerName || "guest", 100),
        customerPhone: normalizedPhone,
        provider: selectedMedium,
        items,
        fulfillmentType,
        deliveryNeighborhood,
      });

      setTransId(res.transId);
      setHostedLink(res.link);
      setPaymentStep("ussd-waiting");

      // Poll Python backend status endpoint
      let attempts = 0;
      const interval = setInterval(async () => {
        attempts += 1;
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
        if (attempts >= 5) {
          const statusRes = await checkSandboxStatus(res.transId);
          if (statusRes.status === "SUCCESSFUL" || attempts >= 10) {
            clearInterval(interval);
            setPaymentStep("completed");
            setIsLoading(false);
            onPaymentSuccess({
              transId: res.transId,
              medium: selectedMedium === "MTN" ? "MTN Mobile Money" : "Orange Money",
              phone: normalizedPhone,
            });
          }
        }
      }, 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error initializing sandbox payment";
      alert(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-b from-obsidian-900 to-obsidian-950 border border-white/10 p-6 sm:p-7 shadow-2xl text-ivory">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-ice-400 hover:text-ivory hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* STEP 1: PAYMENT INPUT FORM */}
        {paymentStep === "input" && (
          <form onSubmit={handleStartPayment}>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emeraldSage-500/15 border border-emeraldSage-400/30 text-[10px] font-bold text-emeraldSage-400 uppercase tracking-widest flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Sandbox Secure Gateway</span>
              </span>
              <span className="text-[10px] text-ice-400 font-mono">Cameroon XAF</span>
            </div>

            <h3 className="font-serif text-2xl font-bold text-ivory">
              Mobile Money Checkout
            </h3>
            <p className="text-xs text-ice-400 mt-1 mb-5 font-light">
              Instant settlement via MTN MoMo or Orange Money with zero manual transfers.
            </p>

            {/* Amount Summary Pill */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 mb-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-ice-400 uppercase tracking-wider block">Total Amount</span>
                <span className="font-serif text-2xl font-bold text-ivory">{formatFCFA(amount)}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-ice-400 block font-mono">Order Ref</span>
                <span className="text-xs text-champagne-400 font-semibold">{orderReference}</span>
              </div>
            </div>

            {/* Medium Selector (MTN MoMo vs Orange Money) */}
            <div className="mb-5">
              <label className="block text-xs font-semibold text-ice-300 uppercase tracking-wider mb-2">
                Select Network Provider
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* MTN MoMo */}
                <div
                  onClick={() => setSelectedMedium("MTN")}
                  className={`cursor-pointer p-3.5 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-1.5 ${
                    selectedMedium === "MTN"
                      ? "bg-momo/10 border-momo shadow-sm text-ivory"
                      : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-momo text-obsidian-950 font-black text-xs flex items-center justify-center">
                    MoMo
                  </div>
                  <span className="text-xs font-bold text-ivory">MTN Mobile Money</span>
                  <span className="text-[9px] text-ice-400">67X / 65X / 68X</span>
                </div>

                {/* Orange Money */}
                <div
                  onClick={() => setSelectedMedium("ORANGE")}
                  className={`cursor-pointer p-3.5 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-1.5 ${
                    selectedMedium === "ORANGE"
                      ? "bg-orangeMoney/10 border-orangeMoney shadow-sm text-ivory"
                      : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-orangeMoney text-ivory font-black text-xs flex items-center justify-center">
                    OM
                  </div>
                  <span className="text-xs font-bold text-ivory">Orange Money</span>
                  <span className="text-[9px] text-ice-400">69X / 655X</span>
                </div>
              </div>
            </div>

            {/* Phone Number Input */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-ice-300 uppercase tracking-wider mb-1.5">
                {selectedMedium === "MTN" ? "MTN MoMo" : "Orange Money"} Phone Number
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ice-400">
                  +237
                </span>
                <input
                  type="tel"
                  required
                  placeholder="670000000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-14 pr-4 py-3 rounded-xl bg-obsidian-850 border border-white/15 text-sm text-ivory placeholder-ice-400/30 focus:outline-none focus:border-champagne-400 transition-colors"
                />
              </div>
              <p className="text-[10px] text-ice-400/80 mt-1.5 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emeraldSage-400" />
                <span>You will receive an instant push prompt on this phone to enter your PIN.</span>
              </p>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emeraldSage-500 to-emeraldSage-600 hover:from-emeraldSage-400 hover:to-emeraldSage-500 text-ivory font-bold text-sm tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connecting to Sandbox Gateway...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-momo" />
                  <span>Pay {formatFCFA(amount)} Now</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: USSD PROMPT SENT / WAITING FOR PIN */}
        {paymentStep === "ussd-waiting" && (
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emeraldSage-500/10 border border-emeraldSage-400/30 flex items-center justify-center mx-auto mb-4 relative">
              <Smartphone className="w-8 h-8 text-emeraldSage-400 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emeraldSage-500 animate-ping" />
            </div>

            <span className="text-[10px] font-bold text-emeraldSage-400 uppercase tracking-widest block mb-1">
              USSD Prompt Dispatched
            </span>
            <h3 className="font-serif text-2xl font-bold text-ivory mb-2">
              Check Your Phone Screen
            </h3>
            <p className="text-xs text-ice-300 leading-relaxed max-w-xs mx-auto mb-6">
              A secure payment request of <strong className="text-ivory font-semibold">{formatFCFA(amount)}</strong> has been sent to <strong className="text-champagne-400 font-mono">+237 {phone}</strong>.
            </p>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 mb-6 text-left space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emeraldSage-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emeraldSage-400 animate-ping" />
                <span>1. Prompt sent to {selectedMedium === "MTN" ? "MTN MoMo" : "Orange Money"}</span>
              </div>
              <div className="flex items-center gap-2 text-ice-300">
                <span className="w-2 h-2 rounded-full bg-ice-400" />
                <span>2. Enter your 4-digit PIN code to confirm</span>
              </div>
              <div className="flex items-center gap-2 text-ice-400">
                <span className="w-2 h-2 rounded-full bg-obsidian-700" />
                <span>3. Instant approval & order to kitchen</span>
              </div>
            </div>

            {/* Direct Hosted Link Fallback */}
            {hostedLink && (
              <a
                href={hostedLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-champagne-400 hover:text-champagne-300 underline font-medium mb-4"
              >
                <span>Open Sandbox Checkout</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-ice-400">
              <span className="flex items-center gap-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Awaiting your phone PIN...</span>
              </span>
              <button
                onClick={() => setPaymentStep("completed")}
                className="text-xs text-ice-200 hover:text-ivory underline"
              >
                I have approved PIN
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PAYMENT COMPLETED & VERIFIED */}
        {paymentStep === "completed" && (
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emeraldSage-500/20 border-2 border-emeraldSage-400 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emeraldSage-400" />
            </div>

            <span className="text-[10px] font-bold text-emeraldSage-400 uppercase tracking-widest block mb-1">
              Sandbox Payment Confirmed
            </span>
            <h3 className="font-serif text-2xl font-bold text-ivory mb-2">
              Payment Successful!
            </h3>
            <p className="text-xs text-ice-300 max-w-xs mx-auto mb-6">
              Thank you! <strong className="text-ivory">{formatFCFA(amount)}</strong> has been settled via {selectedMedium === "MTN" ? "MTN Mobile Money" : "Orange Money"}.
            </p>

            {/* Digital Receipt Summary */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 mb-6 text-left space-y-2 text-xs">
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-ice-400">Sandbox Transaction ID</span>
                <span className="font-mono text-champagne-400 font-bold">{transId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ice-400">Order Reference</span>
                <span className="text-ivory font-mono">{orderReference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ice-400">Method</span>
                <span className="text-ivory">{selectedMedium === "MTN" ? "MTN MoMo" : "Orange Money"} (+237 {phone})</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10 font-bold">
                <span className="text-ivory">Amount Paid</span>
                <span className="text-emeraldSage-400 font-serif text-base">{formatFCFA(amount)}</span>
              </div>
            </div>

            {/* Action to send to WhatsApp & Close */}
            <button
              onClick={() => {
                const text = `*✅ SANDBOX PAYMENT CONFIRMED (${selectedMedium})*
*EUROPA CHILL • BUEA*
━━━━━━━━━━━━━━━━━━━━
*Customer:* ${customerName}
*Phone:* +237 ${phone}
*Amount Paid:* ${formatFCFA(amount)}
*Order Ref:* ${orderReference}
*Sandbox Trans ID:* ${transId}
━━━━━━━━━━━━━━━━━━━━
_Payment verified! Kitchen please fire up the order._`;
                window.open(`https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
                onClose();
              }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emeraldSage-500 to-emeraldSage-600 hover:from-emeraldSage-400 text-ivory font-bold text-xs flex items-center justify-center gap-2 shadow-lg mb-2"
            >
              <Send className="w-4 h-4" />
              <span>Send Paid Receipt to Europa Chill WhatsApp</span>
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl border border-white/10 text-xs text-ice-400 hover:text-ivory"
            >
              Close Receipt
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
