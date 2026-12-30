"use client";

import React, { useEffect, useState } from "react";
import { formatFCFA } from "@/utils/helpers";
import { initiateSandboxPayment, SandboxOrderItemPayload } from "@/services/sandboxPayment";
import { sanitizeInput, normalizeCameroonPhone } from "@/lib/security";
import { 
  X, 
  Smartphone, 
  Loader2, 
  ShieldCheck, 
  Zap,
  Lock,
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
}) => {
  const [selectedMedium, setSelectedMedium] = useState<"MTN" | "ORANGE">("MTN");
  const [phone, setPhone] = useState(customerPhone || "");
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStep, setPaymentStep] = useState<"input" | "sandbox-notice">("input");
  const [transId, setTransId] = useState("");

  useEffect(() => {
    if (isOpen) {
      setPaymentStep("input");
      setTransId("");
      setPhone(customerPhone || "");
    }
  }, [isOpen, customerPhone]);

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
        orderRef: orderReference,
        customerName: sanitizeInput(customerName || "guest", 100),
        customerPhone: normalizedPhone,
        provider: selectedMedium,
        items,
        fulfillmentType,
        deliveryNeighborhood,
      });

      setTransId(res.transId);
      setPaymentStep("sandbox-notice");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error initializing sandbox payment";
      alert(msg);
    } finally {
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
                <span>Sandbox Test Only</span>
              </span>
              <span className="text-[10px] text-ice-400 font-mono">Cameroon XAF</span>
            </div>

            <h3 className="font-serif text-2xl font-bold text-ivory">
              Mobile Money Checkout
            </h3>
            <p className="text-xs text-ice-400 mt-1 mb-5 font-light">
              This test flow does not contact MTN or Orange Money and cannot take payment.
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
                <button
                  type="button"
                  onClick={() => setSelectedMedium("MTN")}
                  className={`w-full cursor-pointer p-3.5 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-1.5 ${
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
                </button>

                {/* Orange Money */}
                <button
                  type="button"
                  onClick={() => setSelectedMedium("ORANGE")}
                  className={`w-full cursor-pointer p-3.5 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-1.5 ${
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
                </button>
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
                <Lock className="w-3 h-3 text-amber-300" />
                <span>Test mode only: no payment prompt is sent and no PIN is requested.</span>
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
                  <span>Creating test record...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-momo" />
                  <span>Create Sandbox Test Record</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Sandbox records are never presented as payment confirmations. */}
        {paymentStep === "sandbox-notice" && (
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-400/30 flex items-center justify-center mx-auto mb-4">
              <Smartphone className="w-8 h-8 text-amber-200" />
            </div>

            <span className="text-[10px] font-bold text-amber-200 uppercase tracking-widest block mb-1">
              No Payment Was Made
            </span>
            <h3 className="font-serif text-2xl font-bold text-ivory mb-2">
              Sandbox Test Recorded
            </h3>
            <p className="text-xs text-ice-300 leading-relaxed max-w-xs mx-auto mb-6">
              This site is not connected to live mobile-money providers. <strong className="text-ivory font-semibold">{formatFCFA(amount)}</strong> remains unpaid; no prompt was sent to <strong className="text-champagne-400 font-mono">+237 {phone}</strong>.
            </p>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 mb-6 text-left space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-ice-400">Test transaction ID</span>
                <span className="font-mono text-champagne-400">{transId}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ice-400">Order reference</span>
                <span className="font-mono text-ivory">{orderReference}</span>
              </div>
              <div className="flex justify-between gap-3 border-t border-white/10 pt-2">
                <span className="text-ice-300">Payment status</span>
                <span className="font-semibold text-amber-200">UNPAID</span>
              </div>
            </div>
            <button type="button" onClick={onClose} className="w-full py-3 rounded-xl border border-white/15 text-sm font-semibold text-ivory hover:bg-white/5">
              Close
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
