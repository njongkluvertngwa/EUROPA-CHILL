"use client";

import React from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { 
  Sparkles, 
  ShieldCheck, 
  BellRing, 
  Clock, 
  Camera, 
  MapPin,
  ExternalLink
} from "lucide-react";

export const ExperienceStory: React.FC = () => {
  const { openReservationWithZone, setIsRingSmileOpen } = useCart();

  const storyPillars = [
    {
      icon: Camera,
      title: "Signature 'Mirror-Mirror' Architecture",
      desc: "Step into our geometric reflective box-paneled walls. Calibrated under warm chandelier lighting to provide the most flattering, vibrant selfies and group photos in Buea.",
    },
    {
      icon: Clock,
      title: "24/7 Continuous Kitchen & Bar",
      desc: "Whether you crave crispy golden chicken wings at 2:00 AM or a sunrise espresso breakfast at 6:00 AM, our kitchen brigade and bar never power down.",
    },
    {
      icon: BellRing,
      title: "Iconic 'Ring for a Smile' Service",
      desc: "No waving or shouting across the room. One press of our discreet bedside-style table bell summons your steward with prompt, respectful, and smiling service.",
    },
    {
      icon: ShieldCheck,
      title: "100% Uninterrupted Power Guarantee",
      desc: "Our commercial silent generator kicks in instantaneously within seconds, ensuring your cold drinks, ice-cold AC, and big-screen football never flicker.",
    },
  ];

  return (
    <section id="experience" className="py-24 bg-obsidian-950 relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP EDITORIAL SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-ice-300 text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
              <span>The Europa Philosophy</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ivory leading-tight">
              Where Upscale Dining <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-ivory via-ice-200 to-champagne-300">
                Meets Midnight Lounge.
              </span>
            </h2>

            <p className="text-ice-400 text-sm sm:text-base leading-relaxed font-light">
              Europa Chill was born from a singular passion: to give Buea a world-class culinary sanctuary that never sleeps. Situated on the pulse of Aya Avenue in Molyko, we merge the elegance of crystal chandeliers with the comforting warmth of authentic Cameroon hospitality.
            </p>

            <p className="text-ice-400 text-sm sm:text-base leading-relaxed font-light">
              From our famous <strong className="text-ivory font-medium">sweet fried plantains and honey-glazed wings</strong> to simmering coastal seafood stews, botanical vegan bowls, and mixology that rivals luxury metropolitan bars—every detail is designed for memorable connection.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={() => openReservationWithZone("mirror-lounge")}
                className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-ivory border border-white/20 font-semibold text-xs sm:text-sm tracking-wide transition-all"
              >
                Experience the Lounge
              </button>
              <button
                onClick={() => setIsRingSmileOpen(true)}
                className="px-5 py-3.5 rounded-full border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] text-ice-200 text-xs sm:text-sm font-semibold transition-all flex items-center gap-2"
              >
                <BellRing className="w-4 h-4 text-champagne-400" />
                <span>Learn About 'Ring for a Smile'</span>
              </button>
            </div>
          </div>

          {/* DUAL COMPOSITE PHOTO GRID */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 relative">
            <div className="space-y-4">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-chill-subtle group">
                <Image
                  src={SITE_CONFIG.mediaAssets.chandelierLounge}
                  alt="Chandelier Lounge"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 text-xs font-semibold text-ice-200">
                  Crystal Statement Lighting
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 text-center">
                <span className="font-serif text-2xl font-bold text-ivory block">24 / 7</span>
                <span className="text-[11px] text-ice-400 uppercase tracking-wider font-light">Non-Stop Service</span>
              </div>
            </div>

            <div className="space-y-4 pt-8">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 text-center">
                <span className="font-serif text-2xl font-bold text-emeraldSage-400 block">4.9 ★</span>
                <span className="text-[11px] text-ice-400 uppercase tracking-wider font-light">380+ Verified Reviews</span>
              </div>
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-chill-subtle group">
                <Image
                  src={SITE_CONFIG.mediaAssets.mirrorWalls}
                  alt="Mirror Accent Walls"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 text-xs font-semibold text-ice-200">
                  Mirror-Mirror Selfie Walls
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* 4 SIGNATURE PILLARS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-10 border-t border-white/10">
          {storyPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5 text-champagne-400" />
                </div>
                <h3 className="font-serif text-base font-bold text-ivory mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs text-ice-400 leading-relaxed font-light">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
