"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { getBueaLocalTime } from "@/utils/helpers";
import { 
  Calendar, 
  ShoppingBag, 
  Clock, 
  MapPin, 
  Zap, 
  ChevronRight, 
  Wind
} from "lucide-react";

export const Hero: React.FC = () => {
  const { setIsReservationOpen, setIsDrawerOpen } = useCart();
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
      {/* Warm, low-light restaurant photography */}
      <div className="absolute inset-0 z-0">
        <Image
          src={SITE_CONFIG.mediaAssets.heroBackground}
          alt="Europa Chill Chandelier Lounge Ambiance"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-40 scale-105 brightness-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0b09]/45 via-[#0c0b09]/55 to-[#0c0b09]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(201,169,109,0.12),transparent_58%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Live local time and opening status */}
        <div className="glass-panel inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-xs sm:text-sm text-ice-200 mb-7 shadow-sm motion-rise">
          <span className="inline-flex h-2 w-2 rounded-full bg-emeraldSage-400"></span>
          <span className="font-semibold text-ivory">Buea (WAT): {bueaInfo.timeString}</span>
          <span className="text-white/20">•</span>
          <span className="text-ice-300 font-light">{bueaInfo.vibe}</span>
          <span className="hidden sm:inline text-white/20">•</span>
          <span className="hidden sm:inline text-emeraldSage-400/90 text-xs font-medium">24/7 Service</span>
        </div>

        {/* MAIN EDITORIAL HEADLINE */}
        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-semibold tracking-tight text-ivory max-w-5xl leading-[1.08] mb-6 motion-rise motion-delay-1">
          Savor the Night. <br className="hidden sm:inline" />
          <span className="text-champagne-gradient">
            Own the Vibe.
          </span>{" "}
          <br />
          <span className="text-3xl sm:text-5xl md:text-6xl font-light italic font-serif text-ice-300/90">
            24 Hours in Buea.
          </span>
        </h1>

        {/* SUBHEADLINE */}
        <p className="text-base sm:text-lg md:text-xl text-ice-200/90 max-w-2xl leading-relaxed mb-9 font-sans font-light motion-rise motion-delay-2">
          From golden <strong className="text-ivory font-medium">Fried Plantains & Crispy Chicken Wings</strong> to signature craft cocktails under the chandeliers—experience Molyko’s premier dining, grill, and late-night lounge on Aya Avenue.
        </p>

        {/* INTERACTIVE DUAL CTA GROUP */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-lg mb-12 motion-rise motion-delay-3">
          
          {/* Primary CTA: Reserve Your Spot */}
          <button
            onClick={() => setIsReservationOpen(true)}
            className="button-primary w-full sm:w-auto flex-1 group relative text-sm sm:text-base tracking-wide shadow-[0_12px_36px_rgba(161,98,7,0.18)]"
          >
            <Calendar className="w-4 h-4" />
            <span>Reserve Your Spot</span>
            <ChevronRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Secondary CTA: Pre-Order Before Arrival */}
          <div className="w-full sm:w-auto flex-1 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-obsidian-900 text-emeraldSage-400 text-[10px] font-bold tracking-wider uppercase border border-emeraldSage-400/30 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5" />
              <span>Zero Wait Time</span>
            </div>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="button-secondary w-full text-sm sm:text-base tracking-wide group"
            >
              <ShoppingBag className="w-4 h-4 text-ice-300 group-hover:scale-110 transition-transform" />
              <span>Pre-Order Ahead</span>
            </button>
          </div>
        </div>

        <div className="w-full max-w-3xl border-t border-white/15 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left motion-rise motion-delay-3">
          <div className="flex items-center justify-center sm:justify-start gap-2.5 text-sm text-ice-200">
            <Clock className="w-4 h-4 text-champagne-400 shrink-0" />
            <span>Open 24 hours</span>
          </div>
          <div className="flex items-center justify-center gap-2.5 text-sm text-ice-200">
            <Wind className="w-4 h-4 text-champagne-400 shrink-0" />
            <span>Lounge, loft & balcony</span>
          </div>
          <div className="flex items-center justify-center sm:justify-end gap-2.5 text-sm text-ice-200">
            <MapPin className="w-4 h-4 text-champagne-400 shrink-0" />
            <span>Aya Ave, Molyko</span>
          </div>
        </div>

      </div>
    </section>
  );
};
