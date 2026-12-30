"use client";

import React, { useState } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { 
  Sparkles, 
  Wind, 
  Heart, 
  Users, 
  Calendar, 
  CheckCircle2, 
  BellRing,
  Camera,
  Layers
} from "lucide-react";

export const SeatingZones: React.FC = () => {
  const [activeZoneId, setActiveZoneId] = useState(SITE_CONFIG.zones[0].id);
  const { openReservationWithZone, setIsRingSmileOpen } = useCart();

  const activeZone = SITE_CONFIG.zones.find((z) => z.id === activeZoneId) || SITE_CONFIG.zones[0];

  return (
    <section id="zones" className="site-section overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* SECTION HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow mb-3">
            <Layers className="w-3.5 h-3.5 text-champagne-400" />
            <span>Multi-Level Destination</span>
          </div>
          <h2 className="section-title mb-4">
            Choose Your Vibe
          </h2>
          <p className="section-intro">
            Whether you desire football screenings and mirror selfies in the chilled AC lounge, romantic candlelit seclusion in the loft, or open-air balcony breezes over Aya Avenue—Europa Chill offers three curated atmospheric sanctuaries.
          </p>
        </div>

        {/* ZONE SELECTOR TABS */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
          {SITE_CONFIG.zones.map((zone) => {
            const isActive = zone.id === activeZoneId;
            return (
              <button
                key={zone.id}
                onClick={() => setActiveZoneId(zone.id)}
                aria-pressed={isActive}
                className={`relative min-h-11 px-4 sm:px-5 py-2.5 rounded-2xl font-medium text-xs sm:text-sm transition-all flex items-center gap-2.5 ${
                  isActive
                    ? "bg-gold-500 text-white border border-gold-500 shadow-champagne-soft"
                    : "bg-white/[0.02] text-ice-300 hover:text-ivory border border-white/10 hover:border-champagne-400/30"
                }`}
              >
                {zone.id === "mirror-lounge" && <Camera className={`w-4 h-4 ${isActive ? "text-champagne-300" : "text-ice-400"}`} />}
                {zone.id === "upstairs-loft" && <Heart className={`w-4 h-4 ${isActive ? "text-champagne-300" : "text-ice-400"}`} />}
                {zone.id === "aya-balcony" && <Wind className={`w-4 h-4 ${isActive ? "text-champagne-300" : "text-ice-400"}`} />}
                <span className="font-semibold">
                  {zone.id === "mirror-lounge" ? "Mirror Lounge" : zone.id === "upstairs-loft" ? "Upstairs Loft" : "Aya Balcony"}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  isActive ? "bg-white/20 text-white font-bold" : "bg-white/5 text-ice-400"
                }`}>
                  {zone.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected seating zone */}
        <div className="glass-panel rounded-3xl p-6 sm:p-10 shadow-chill-subtle">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* LEFT: ZONE MEDIA */}
            <div className="lg:col-span-7 relative">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 shadow-xl group">
                <Image
                  src={activeZone.image}
                  alt={activeZone.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent" />
                
                {/* Floating Overlay Badge */}
                <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-obsidian-950/80 border border-white/15 backdrop-blur-md text-xs font-semibold text-ice-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-champagne-300" />
                  <span>{activeZone.badge}</span>
                </div>

                {/* Floating Bottom Info */}
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-ivory bg-obsidian-950/85 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10">
                  <span className="flex items-center gap-1.5 text-ice-200 font-medium">
                    <Users className="w-3.5 h-3.5 text-champagne-400" />
                    Capacity: {activeZone.capacity}
                  </span>
                  <span className="text-ice-400">Vibe: <strong className="text-ivory">{activeZone.vibe}</strong></span>
                </div>
              </div>
            </div>

            {/* RIGHT: ZONE DETAILS */}
            <div className="lg:col-span-5 flex flex-col justify-between h-full">
              <div>
                <span className="text-champagne-400 font-sans text-xs tracking-widest uppercase font-semibold">
                  {activeZone.subtitle}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1 mb-4">
                  {activeZone.name}
                </h3>
                <p className="text-ice-400 text-sm sm:text-base leading-relaxed mb-6 font-light">
                  {activeZone.description}
                </p>

                {/* SIGNATURE HIGHLIGHTS */}
                <div className="space-y-2.5 mb-8">
                  {activeZone.features.map((feat, index) => (
                    <div key={index} className="flex items-start gap-2.5 text-xs sm:text-sm text-ice-200">
                      <CheckCircle2 className="w-4 h-4 text-emeraldSage-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => openReservationWithZone(activeZone.id)}
                  className="button-primary flex-1 tracking-wide text-xs sm:text-sm"
                >
                  <Calendar className="w-4 h-4 text-champagne-300" />
                  <span>Reserve This Zone</span>
                </button>

                {activeZone.id === "mirror-lounge" && (
                  <button
                    onClick={() => setIsRingSmileOpen(true)}
                    className="button-secondary text-xs"
                  >
                    <BellRing className="w-4 h-4 text-champagne-400" />
                    <span>Test "Ring for a Smile"</span>
                  </button>
                )}
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
