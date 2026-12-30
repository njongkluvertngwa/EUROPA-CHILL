"use client";

import React, { useState } from "react";
import Image from "next/image";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { 
  PartyPopper, 
  GraduationCap, 
  Tv, 
  Check, 
  Calendar, 
  ShieldCheck, 
  Send
} from "lucide-react";

export const EventsSection: React.FC = () => {
  const { openReservationWithZone } = useCart();
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryType, setInquiryType] = useState("Birthday Celebration");
  const [guestEst, setGuestEst] = useState("10 - 20 Guests");

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `*🎉 PRIVATE EVENT / GROUP CELEBRATION INQUIRY*
━━━━━━━━━━━━━━━━━━━━
*Host Name:* ${inquiryName}
*Event Type:* ${inquiryType}
*Estimated Guests:* ${guestEst}
*Venue:* Europa Chill (Aya Ave, Buea)
━━━━━━━━━━━━━━━━━━━━
_Hello Europa Chill team! I would like to inquire about group platters and table arrangements for our event._`;

    window.open(`https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const eventTypes = [
    {
      title: "Kids' Birthdays & Family Feasts",
      icon: PartyPopper,
      desc: "Wholesome, daytime birthday setups with customized kids' platters (crispy chicken strips, sweet dodo, mini crepes, ice cream), high chairs, and balloon arrangements.",
      idealFor: "Ages 1 - 14 & Family Gatherings",
    },
    {
      title: "University Graduations (UB & CUIB)",
      icon: GraduationCap,
      desc: "Celebrate your academic triumph with the Europa Grand Fiesta Board, champagne toasts, photo sessions against the mirror walls, and late-night lounge celebrations.",
      idealFor: "Groups of 6 to 30 Patrons",
    },
    {
      title: "Big Match Screenings & Fan Nights",
      icon: Tv,
      desc: "Two 75-inch screens tuned to Premier League, Champions League, and AFCON clashes. Buckets of ice-cold Kadji beer, flame-grilled beef brochettes, and electric stadium atmosphere.",
      idealFor: "Football Enthusiasts & Supporters",
    },
  ];

  return (
    <section id="events" className="site-section site-section--alternate">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="section-eyebrow mb-3">
            <PartyPopper className="w-3.5 h-3.5 text-champagne-400" />
            <span>Celebrations & Private Catering</span>
          </div>
          <h2 className="section-title mb-4">
            Host Unforgettable Moments
          </h2>
          <p className="section-intro">
            From milestones to intimate anniversary dinners, our multi-level lounge offers bespoke menus, audio-visual systems, dedicated floor stewards, and uninterrupted backup power.
          </p>
        </div>

        {/* 3 EVENT TILES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {eventTypes.map((event, idx) => {
            const Icon = event.icon;
            return (
              <div
                key={idx}
                className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                    <Icon className="w-5 h-5 text-champagne-300" />
                  </div>
                  <span className="text-[10px] font-bold text-champagne-400 uppercase tracking-wider">
                    {event.idealFor}
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-ivory mt-1 mb-3">
                    {event.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ice-400 leading-relaxed font-light">
                    {event.desc}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-white/10">
                  <button
                    onClick={() => openReservationWithZone("mirror-lounge")}
                    className="button-secondary w-full text-xs"
                  >
                    <Calendar className="w-3.5 h-3.5 text-champagne-400" />
                    <span>Reserve for Event</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* AMENITIES & UNINTERRUPTED POWER BANNER */}
        <div className="glass-panel rounded-3xl p-8 sm:p-10 shadow-chill-subtle">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7">
              <span className="text-xs font-bold text-emeraldSage-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                <ShieldCheck className="w-4 h-4 text-emeraldSage-400" />
                <span>Zero Interruptions Guaranteed</span>
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mb-3">
                Full Silent Generator Backup & Family Comfort
              </h3>
              <p className="text-xs sm:text-sm text-ice-400 leading-relaxed mb-6 font-light">
                Never worry about sudden city power cuts during your special dinner or football match. Our commercial silent generator kicks in instantaneously within seconds, preserving full ice-cold air conditioning, TV screens, POS terminals, and ambient lighting.
              </p>

              {/* Amenities Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-ivory">
                {SITE_CONFIG.amenities.map((am, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emeraldSage-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-ivory block font-medium">{am.title}</strong>
                      <span className="text-ice-400 text-[11px] font-light">{am.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Event Inquiry Form */}
            <div className="glass-card lg:col-span-5 rounded-2xl p-6">
              <h4 className="font-serif text-lg font-bold text-ivory mb-1">
                Plan a Custom Celebration
              </h4>
              <p className="text-[11px] text-ice-400 mb-4 font-light">
                Chat directly with our event coordinator for custom decorations, platter menus, or private room buyouts.
              </p>

              <form onSubmit={handleInquiry} className="space-y-3">
                <div>
                  <label htmlFor="event-inquiry-name" className="mb-1 block text-xs font-medium text-ice-200">
                    Your name
                  </label>
                  <input
                    id="event-inquiry-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Name of the event organizer"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    className="min-h-11 w-full rounded-xl bg-obsidian-850 border border-white/10 px-3 text-sm text-ivory placeholder-ice-400/60 focus:outline-none focus:border-champagne-400/50"
                  />
                </div>
                <div>
                  <label htmlFor="event-inquiry-type" className="mb-1 block text-xs font-medium text-ice-200">
                    Event type
                  </label>
                  <select
                    id="event-inquiry-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="min-h-11 w-full rounded-xl bg-obsidian-850 border border-white/10 px-3 text-sm text-ivory focus:outline-none focus:border-champagne-400/50"
                  >
                    <option value="Birthday Party">Birthday Party</option>
                    <option value="Graduation Dinner">Graduation Dinner</option>
                    <option value="Company / Team Dinner">Company / Team Dinner</option>
                    <option value="Football Match Group">Football Match Viewing Group</option>
                    <option value="Private Lounge Buyout">Private Loft / Balcony Buyout</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="event-inquiry-guests" className="mb-1 block text-xs font-medium text-ice-200">
                    Expected guests
                  </label>
                  <select
                    id="event-inquiry-guests"
                    value={guestEst}
                    onChange={(e) => setGuestEst(e.target.value)}
                    className="min-h-11 w-full rounded-xl bg-obsidian-850 border border-white/10 px-3 text-sm text-ivory focus:outline-none focus:border-champagne-400/50"
                  >
                    <option value="5 - 10 Guests">5 - 10 Guests</option>
                    <option value="10 - 20 Guests">10 - 20 Guests</option>
                    <option value="20 - 40 Guests">20 - 40 Guests</option>
                    <option value="40+ Guests (Full Lounge)">40+ Guests (Full Lounge)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="button-primary w-full text-xs"
                >
                  <Send className="w-3.5 h-3.5 text-champagne-300" />
                  <span>Send WhatsApp Inquiry</span>
                </button>
              </form>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
