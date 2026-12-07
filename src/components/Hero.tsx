"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { getBueaLocalTime } from "@/utils/helpers";
import DataStrings from "@/components/DataStrings";
import { 
  Sparkles, 
  Calendar, 
  ShoppingBag, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Zap, 
  ChevronRight, 
  Wind,
  BellRing
} from "lucide-react";

export const Hero: React.FC = () => {
  const { setIsReservationOpen, setIsDrawerOpen, setIsRingSmileOpen } = useCart();
  const [bueaInfo, setBueaInfo] = useState({
    timeString: "10:30 PM",
    vibe: "Late-Night Lounge & Chill",
    greeting: "Good Evening",
  });

  useEffect(() => {
    const updateTime = () => {
      setBueaInfo(getBueaLocalTime());
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-[92vh] lg:min-h-screen flex items-center justify-center pt-28 pb-16 overflow-hidden bg-obsidian-950">
      {/* SWEET DARK BACKGROUND WITH COLD AMBIENT HIGHLIGHTS */}
      <div className="absolute inset-0 z-0">
        <Image
          src={SITE_CONFIG.mediaAssets.heroBackground}
          alt="Europa Chill Chandelier Lounge Ambiance"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35 scale-105 filter brightness-75 contrast-110"
        />
        {/* Soft, deep velvety gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09080d] via-[#09080d]/70 to-[#09080d]/30" />
        {/* Interactive DataStrings Generative Flow Canvas */}
        <div className="absolute inset-0 pointer-events-none opacity-80">
          <DataStrings
            orientation="down"
            colorMode="flow"
            palette={["#CBB37E", "#E2E8F0", "#94A3B8", "#3E7B5C"]}
            background="transparent"
            strands={900}
            focus={0}
            waist={50}
            sweep={12}
            reach={100}
            curve={92}
            strandWidth={20}
            strandOpacity={14}
            particles={160}
            cursor={50}
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-200/[0.12] via-transparent to-transparent pointer-events-none" />
        <div className="ambient-orb -top-24 left-[12%] w-72 h-72 bg-fuchsia-300/15" />
        <div className="ambient-orb top-1/3 right-[8%] w-80 h-80 bg-amber-200/10 [animation-delay:-5s]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.22)_50%,transparent_65%)] bg-[length:220%_100%] animate-[shimmer_12s_linear_infinite] pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* LIVE TIME & VIBE STATUS PILL (Cold & Light) */}
        <div className="glass-panel inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-xs sm:text-sm text-ice-200 mb-7 shadow-sm motion-rise">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emeraldSage-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emeraldSage-400"></span>
          </span>
          <span className="font-semibold text-ivory">Buea (WAT): {bueaInfo.timeString}</span>
          <span className="text-white/20">•</span>
          <span className="text-ice-300 font-light">{bueaInfo.vibe}</span>
          <span className="hidden sm:inline text-white/20">•</span>
          <span className="hidden sm:inline text-emeraldSage-400/90 text-xs font-medium">24/7 Service</span>
        </div>

        {/* MAIN EDITORIAL HEADLINE */}
        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-ivory max-w-5xl leading-[1.08] mb-6 motion-rise motion-delay-1">
          Savor the Night. <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fff7e9] via-[#f3d8a0] to-[#d7a6c0]">
            Own the Vibe.
          </span>{" "}
          <br />
          <span className="text-3xl sm:text-5xl md:text-6xl font-light italic font-serif text-ice-300/90">
            24 Hours in Buea.
          </span>
        </h1>

        {/* SUBHEADLINE */}
        <p className="text-base sm:text-lg md:text-xl text-ice-300/90 max-w-3xl leading-relaxed mb-10 font-sans font-light motion-rise motion-delay-2">
          From golden <strong className="text-ivory font-medium">Fried Plantains & Crispy Chicken Wings</strong> to signature craft cocktails under the chandeliers—experience Molyko’s premier dining, grill, and late-night lounge on Aya Avenue.
        </p>

        {/* INTERACTIVE DUAL CTA GROUP */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-lg mb-12 motion-rise motion-delay-3">
          
          {/* Primary CTA: Reserve Your Spot */}
          <button
            onClick={() => setIsReservationOpen(true)}
            className="w-full sm:w-auto flex-1 group relative px-7 py-4 rounded-full bg-gradient-to-r from-[#f3d8a0]/20 to-[#bb8aa9]/20 hover:from-[#f3d8a0]/30 hover:to-[#bb8aa9]/30 text-ivory font-medium text-sm sm:text-base tracking-wide border border-[#f3d8a0]/30 shadow-[0_12px_40px_rgba(198,151,119,0.12)] hover:scale-[1.02] active:scale-98 transition-all flex items-center justify-center gap-2 overflow-hidden backdrop-blur-xl"
          >
            <Calendar className="w-4 h-4 text-champagne-300" />
            <span>Reserve Your Spot</span>
            <ChevronRight className="w-4 h-4 text-ice-400 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Secondary CTA: Pre-Order Before Arrival */}
          <div className="w-full sm:w-auto flex-1 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-emeraldSage-500/20 text-emeraldSage-400 text-[10px] font-bold tracking-wider uppercase border border-emeraldSage-400/30 flex items-center gap-1 backdrop-blur-md">
              <Zap className="w-2.5 h-2.5" />
              <span>Zero Wait Time</span>
            </div>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="w-full px-7 py-4 rounded-full bg-obsidian-900/80 hover:bg-obsidian-850 text-ivory font-medium text-sm sm:text-base tracking-wide border border-white/10 hover:border-white/25 shadow-sm active:scale-98 transition-all flex items-center justify-center gap-2 group"
            >
              <ShoppingBag className="w-4 h-4 text-ice-300 group-hover:scale-110 transition-transform" />
              <span>Pre-Order Ahead</span>
            </button>
          </div>
        </div>

        {/* "RING FOR A SMILE" TEASER CARD (Cold & Light) */}
        <button
          type="button"
          onClick={() => setIsRingSmileOpen(true)}
          className="glass-card cursor-pointer mb-12 px-4 py-2.5 rounded-2xl flex items-center gap-3 group max-w-xl motion-rise text-left"
        >
          <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4 text-champagne-300 group-hover:rotate-12 transition-transform" />
          </div>
          <div className="text-left text-xs sm:text-sm">
            <span className="font-semibold text-ivory">Seated at Europa Chill? </span>
            <span className="text-ice-400">Tap to test our iconic </span>
            <span className="text-champagne-300 font-medium underline decoration-white/20">"Ring for a Smile"</span>
            <span className="text-ice-400"> table service chime.</span>
          </div>
        </button>

        {/* TRUST & SOCIAL PROOF BAR */}
        <div className="glass-panel w-full max-w-5xl p-3 sm:p-4 rounded-3xl grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 text-left motion-rise motion-delay-3">
          
          <div className="glass-card flex items-center gap-3 p-3.5 rounded-2xl">
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-ice-200" />
            </div>
            <div>
              <p className="text-xs font-bold text-ivory">Open 24/7 Non-Stop</p>
              <p className="text-[11px] text-ice-400">Mon–Sun Always Serving</p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-3 p-3.5 rounded-2xl">
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <Wind className="w-4 h-4 text-ice-200" />
            </div>
            <div>
              <p className="text-xs font-bold text-ivory">3 Ambiances</p>
              <p className="text-[11px] text-ice-400">AC Lounge, Loft & Balcony</p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-3 p-3.5 rounded-2xl">
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-emeraldSage-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-ivory">MTN MoMo & Orange</p>
              <p className="text-[11px] text-ice-400">Sandbox Mobile Money</p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-3 p-3.5 rounded-2xl">
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-ice-200" />
            </div>
            <div>
              <p className="text-xs font-bold text-ivory">Aya Ave, Molyko</p>
              <p className="text-[11px] text-ice-400">Opposite TFC Juice Bar</p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
