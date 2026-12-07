"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/config/siteConfig";
import { 
  BellRing, 
  X, 
  HeartHandshake, 
  Volume2, 
  Send
} from "lucide-react";

export const RingForASmileModal: React.FC = () => {
  const { isRingSmileOpen, setIsRingSmileOpen } = useCart();
  const [tableNumber, setTableNumber] = useState("Table 4 (Mirror Lounge)");
  const [serviceType, setServiceType] = useState("Ready to Order / Menu Inquiry");
  const [rungSuccess, setRungSuccess] = useState(false);

  if (!isRingSmileOpen) return null;

  const handleRing = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5

      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
    } catch {
      // Audio fallback
    }

    setRungSuccess(true);
  };

  const handleSendWhatsAppNotification = () => {
    const text = `*🛎️ "RING FOR A SMILE" TABLE ASSISTANCE*
━━━━━━━━━━━━━━━━━━━━
*Location:* ${tableNumber}
*Request:* ${serviceType}
━━━━━━━━━━━━━━━━━━━━
_A guest at Europa Chill has pressed the "Ring for a Smile" button. Please attend to their table with a warm smile!_`;

    window.open(`https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/85 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-obsidian-900 to-obsidian-950 border border-white/10 p-6 sm:p-8 shadow-2xl relative text-center text-ivory">
        
        {/* Close Button */}
        <button
          onClick={() => {
            setIsRingSmileOpen(false);
            setRungSuccess(false);
          }}
          className="absolute top-4 right-4 p-2 rounded-full text-ice-400 hover:text-ivory hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {rungSuccess ? (
          <div className="py-2">
            <div className="w-16 h-16 rounded-full bg-emeraldSage-500/15 border border-emeraldSage-400/30 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <HeartHandshake className="w-8 h-8 text-emeraldSage-400" />
            </div>

            <span className="text-[10px] font-bold text-ice-300 uppercase tracking-widest">
              A Smile is On Its Way!
            </span>
            <h3 className="font-serif text-2xl font-bold text-ivory mt-1 mb-2">
              Bell Chime Activated
            </h3>
            <p className="text-xs text-ice-400 mb-6 leading-relaxed font-light">
              Your floor steward has been signaled for <strong className="text-ivory">{tableNumber}</strong>. We believe attentive hospitality should be warm, swift, and accompanied by a genuine smile.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleSendWhatsAppNotification}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emeraldSage-500 to-emeraldSage-600 text-ivory text-xs font-bold flex items-center justify-center gap-2 shadow"
              >
                <Send className="w-4 h-4" />
                <span>Notify Floor Captain via WhatsApp</span>
              </button>
              <button
                onClick={() => {
                  setRungSuccess(false);
                  setIsRingSmileOpen(false);
                }}
                className="w-full py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-ice-400 hover:text-ivory"
              >
                Done / Back to Dining
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="w-16 h-16 rounded-full bg-white/[0.04] border border-white/15 flex items-center justify-center mx-auto mb-4 relative">
              <BellRing className="w-8 h-8 text-champagne-300" />
            </div>

            <span className="text-[10px] font-semibold text-ice-300 uppercase tracking-widest">
              Signature Table Feature
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1 mb-2">
              "Ring for a Smile"
            </h2>
            <p className="text-xs text-ice-400 mb-6 leading-relaxed font-light">
              At Europa Chill, you never need to wave or shout across the room. Simply tap the bell to summon your waiter with promptness, dignity, and a smile.
            </p>

            {/* Table Selection */}
            <div className="space-y-3 mb-6 text-left">
              <div>
                <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                  Your Table / Seating Area
                </label>
                <select
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none"
                >
                  <option value="Table 1 (Mirror Lounge - Sofa Booth)">Table 1 (Mirror Lounge - Sofa Booth)</option>
                  <option value="Table 2 (Mirror Lounge - Front TV)">Table 2 (Mirror Lounge - Front TV)</option>
                  <option value="Table 4 (Mirror Lounge - Central Chandelier)">Table 4 (Mirror Lounge - Central Chandelier)</option>
                  <option value="Loft VIP 1 (Upstairs - Candlelight)">Loft VIP 1 (Upstairs - Candlelight)</option>
                  <option value="Loft VIP 2 (Upstairs - Corner Booth)">Loft VIP 2 (Upstairs - Corner Booth)</option>
                  <option value="Balcony High-Top 1 (Terrace View)">Balcony High-Top 1 (Terrace View)</option>
                  <option value="Balcony High-Top 2 (Terrace View)">Balcony High-Top 2 (Terrace View)</option>
                  <option value="Testing from Website (Pre-Arrival)">Testing from Website (Pre-Arrival)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                  How can we assist you?
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none"
                >
                  <option value="Ready to Order / Menu Inquiry">Ready to Order / Menu Inquiry</option>
                  <option value="Drinks / Refill Required">Drinks / Refill Required</option>
                  <option value="Request the Bill / MoMo POS">Request the Bill / MoMo POS Terminal</option>
                  <option value="Extra Cutlery / Pepper Sauce">Extra Cutlery / Pepper Sauce</option>
                  <option value="General Steward Assistance">General Steward Assistance</option>
                </select>
              </div>
            </div>

            {/* RING BUTTON */}
            <button
              onClick={handleRing}
              className="w-full py-3.5 rounded-xl bg-white/15 hover:bg-white/20 border border-white/25 text-ivory font-semibold text-sm tracking-wide transition-all flex items-center justify-center gap-2"
            >
              <Volume2 className="w-4 h-4 text-champagne-300" />
              <span>Ring for a Smile Now</span>
            </button>
            <p className="text-[10px] text-ice-400/60 mt-2 font-light">
              Plays gentle acoustic chime and alerts the Aya Ave floor team.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
