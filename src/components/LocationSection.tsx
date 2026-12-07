"use client";

import React from "react";
import { SITE_CONFIG } from "@/config/siteConfig";
import { 
  MapPin, 
  Navigation, 
  Car, 
  PhoneCall, 
  ExternalLink, 
  Send, 
  ShieldCheck,
  ImageIcon
} from "lucide-react";

export const LocationSection: React.FC = () => {
  return (
    <section id="location" className="py-24 bg-obsidian-950 relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-ice-300 text-xs font-semibold uppercase tracking-widest mb-3">
            <MapPin className="w-3.5 h-3.5 text-champagne-400" />
            <span>Prime Aya Avenue Address</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ivory mb-4">
            Find Us on Aya Avenue, Molyko
          </h2>
          <p className="text-ice-400 text-sm sm:text-base leading-relaxed font-light">
            Conveniently positioned directly opposite TFC Juice Bar, just 200 meters from the famous UB Junction. Whether arriving by taxi, personal car, or on foot, finding Europa Chill is effortless.
          </p>
        </div>

        {/* 2-COLUMN LAYOUT: MAP + ARRIVAL GUIDE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* INTERACTIVE MAP CONTAINER */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-white/10 bg-obsidian-900 shadow-chill-subtle relative min-h-[380px] flex flex-col justify-between">
            <iframe
              title="Europa Chill Location Map"
              src={SITE_CONFIG.location.googleMapsEmbedSrc}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "380px", filter: "invert(90%) hue-rotate(180deg) contrast(90%)" }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full flex-1"
            />

            {/* Map Overlay Card */}
            <div className="p-4 sm:p-5 bg-obsidian-950 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-champagne-400 tracking-wider">
                  Plus Code: {SITE_CONFIG.location.plusCode}
                </span>
                <p className="text-xs sm:text-sm text-ivory font-semibold mt-0.5">
                  Aya Ave, Molyko, Buea (Opposite TFC Juice Bar)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={SITE_CONFIG.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-ivory font-semibold text-xs flex items-center gap-1.5 transition-all shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5 text-champagne-300" />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-ice-400" />
                </a>
              </div>
            </div>
          </div>

          {/* ARRIVAL & PARKING TIPS */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            {/* Practical Arrival Details Card */}
            <div className="rounded-3xl bg-white/[0.02] border border-white/10 p-6 sm:p-7 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-ivory mb-4 flex items-center gap-2">
                <Car className="w-5 h-5 text-champagne-400" />
                <span>Arrival & Parking Guide</span>
              </h3>

              <div className="space-y-4 text-xs sm:text-sm text-ice-400">
                <div>
                  <strong className="text-ivory block mb-1">Easy Taxi & Ride Drop-off:</strong>
                  <p className="leading-relaxed font-light">
                    Instruct any town taxi driver or ride service: <em className="text-ice-200 font-medium">"Aya Avenue, directly opposite TFC Juice Bar near UB Junction."</em> Drivers can drop you off safely right at our welcoming glass entrance.
                  </p>
                </div>

                <div>
                  <strong className="text-ivory block mb-1">Guest Parking:</strong>
                  <p className="leading-relaxed font-light">
                    {SITE_CONFIG.location.parkingInfo}
                  </p>
                </div>

                <div>
                  <strong className="text-ivory block mb-1">Google Business Gallery:</strong>
                  <p className="leading-relaxed font-light">
                    Browse customer mirror selfies and real-time food reviews directly on our verified Google Maps listing.
                  </p>
                </div>
              </div>
            </div>

            {/* Concierge & Direct Dial Card */}
            <div className="rounded-3xl bg-gradient-to-b from-white/[0.03] to-white/[0.01] border border-white/10 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-emeraldSage-400 uppercase tracking-widest flex items-center gap-1 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Always Open • 24/7 Floor Host</span>
                </span>
                <h4 className="font-serif text-lg font-bold text-ivory mb-2">
                  Need Help Finding Us at Night?
                </h4>
                <p className="text-xs text-ice-400 leading-relaxed mb-6 font-light">
                  Our front-of-house floor staff is on duty 24 hours. Call or send a quick WhatsApp if you require assistance with directions or parking guidance.
                </p>
              </div>

              <div className="flex gap-3">
                <a
                  href={`tel:${SITE_CONFIG.contact.displayPhone}`}
                  className="flex-1 py-3 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-ivory text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-champagne-300" />
                  <span>Call Staff</span>
                </a>
                <a
                  href={`https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent("Hello Europa Chill! I'm on Aya Ave looking for directions.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-emeraldSage-500 hover:bg-emeraldSage-600 text-ivory text-xs font-bold flex items-center justify-center gap-2 transition-all shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
