"use client";

import React from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/siteConfig";
import { 
  Sparkles, 
  MapPin, 
  Clock, 
  PhoneCall, 
  Mail, 
  Send,
  Heart,
  ExternalLink,
  ShieldCheck
} from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/SocialIcons";

export const Footer: React.FC = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": SITE_CONFIG.brand.name,
    "legalName": SITE_CONFIG.brand.legalName,
    "url": `https://${SITE_CONFIG.brand.domain}`,
    "image": [
      SITE_CONFIG.mediaAssets.chandelierLounge,
      SITE_CONFIG.mediaAssets.friedPlantainsAndWings,
      SITE_CONFIG.mediaAssets.mirrorWalls,
    ],
    "description": SITE_CONFIG.brand.heroSubheadline,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": SITE_CONFIG.location.street,
      "addressLocality": SITE_CONFIG.location.city,
      "addressRegion": SITE_CONFIG.location.region,
      "addressCountry": "CM",
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": SITE_CONFIG.location.coordinates.lat,
      "longitude": SITE_CONFIG.location.coordinates.lng,
    },
    "telephone": SITE_CONFIG.contact.displayPhone,
    "servesCuisine": ["African", "Cameroonian", "Grill", "Continental", "Vegan", "Cocktails"],
    "priceRange": "1,500 FCFA - 22,000 FCFA",
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "00:00",
        "closes": "23:59",
      },
    ],
    "acceptsReservations": "True",
    "hasMenu": `https://${SITE_CONFIG.brand.domain}/#menu`,
    "paymentAccepted": "Cash, MTN Mobile Money Sandbox, Orange Money Sandbox, NFC Contactless",
  };

  return (
    <footer className="bg-obsidian-950 border-t border-white/10 text-ivory relative pt-16 pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* BRAND COLUMN */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-champagne-300" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-wider text-ivory">
                  EUROPA <span className="text-champagne-400 font-sans tracking-widest text-xl font-light">CHILL</span>
                </span>
                <span className="text-[10px] tracking-widest uppercase text-ice-400/70 font-sans">
                  Restaurant, Grill & Cocktail Lounge
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-ice-400 leading-relaxed font-light max-w-sm">
              Where Buea Comes to Chill, Dine & Shine, 24/7. Signature mirror walls, warm chandelier lighting, authentic Cameroon coastal grill, and handcrafted late-night cocktails on Aya Avenue.
            </p>

            {/* Social Icons & Google Link */}
            <div className="pt-2 flex items-center gap-3">
              <a
                href={`https://instagram.com/${SITE_CONFIG.contact.instagram.replace('@','')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center text-ice-400 hover:text-ivory hover:border-white/25 transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={`https://facebook.com/${SITE_CONFIG.contact.facebook}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center text-ice-400 hover:text-ivory hover:border-white/25 transition-colors"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href={SITE_CONFIG.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center text-ice-400 hover:text-champagne-300 hover:border-white/25 transition-colors"
                title="Google Maps Business Profile"
              >
                <MapPin className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${SITE_CONFIG.contact.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-emeraldSage-500/20 border border-emeraldSage-400/30 flex items-center justify-center text-emeraldSage-400 hover:bg-emeraldSage-500 hover:text-ivory transition-all"
                aria-label="WhatsApp Concierge"
              >
                <Send className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-ice-200 uppercase tracking-widest">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-ice-400 font-light">
              <li>
                <a href="#experience" className="hover:text-ivory transition-colors">The Experience</a>
              </li>
              <li>
                <a href="#zones" className="hover:text-ivory transition-colors">Seating Zones</a>
              </li>
              <li>
                <a href="#menu" className="hover:text-ivory transition-colors">Culinary & Bar Menu</a>
              </li>
              <li>
                <a href="#preorder" className="hover:text-ivory transition-colors">Pre-Order Ahead</a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-ivory transition-colors">Mirror Gallery</a>
              </li>
              <li>
                <a href="#location" className="hover:text-ivory transition-colors">Location & Directions</a>
              </li>
            </ul>
          </div>

          {/* OPERATING HOURS */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-ice-200 uppercase tracking-widest flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-champagne-400" />
              <span>Hours</span>
            </h4>
            <div className="text-xs space-y-1 text-ice-400 font-light">
              <p className="font-semibold text-emeraldSage-400">Open 24/7 Non-Stop</p>
              <p>Monday – Sunday</p>
              <p className="text-[11px] text-ice-300 pt-1">Kitchen & Bar Active Day & Night</p>
              <p className="text-[11px] text-ice-400/70 pt-2 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emeraldSage-400" />
                <span>Uninterrupted Power Backup</span>
              </p>
            </div>
          </div>

          {/* CONTACT & SANDBOX PAYMENT BADGE */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-ice-200 uppercase tracking-widest">
              Aya Ave Concierge
            </h4>
            <ul className="space-y-2.5 text-xs text-ice-400 font-light">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-champagne-400 shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.location.street}, {SITE_CONFIG.location.neighborhood}, {SITE_CONFIG.location.city}</span>
              </li>
              <li className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-champagne-400 shrink-0" />
                <a href={`tel:${SITE_CONFIG.contact.displayPhone}`} className="hover:text-ivory">
                  {SITE_CONFIG.contact.displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-champagne-400 shrink-0" />
                <a href={`mailto:${SITE_CONFIG.contact.email}`} className="hover:text-ivory">
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
            </ul>

            {/* Sandbox Gateway Accepted Pill */}
            <div className="mt-4 pt-3 border-t border-white/10">
              <span className="text-[10px] text-ice-400 uppercase tracking-wider block mb-1.5 font-medium">
                Sandbox Mobile Payment
              </span>
              <div className="flex items-center gap-2 text-[11px] text-ice-200 font-semibold">
                <span className="px-2 py-0.5 rounded bg-emeraldSage-500/15 border border-emeraldSage-400/30 text-emeraldSage-400 text-[10px]">
                  Sandbox
                </span>
                <span>MTN Mobile Money & Orange Money</span>
              </div>
            </div>
          </div>

        </div>

        {/* COPYRIGHT & SIGN OFF */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-ice-400 gap-4 font-light">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brand.legalName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a 
              href={SITE_CONFIG.location.googleMapsUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-ivory transition-colors flex items-center gap-1"
            >
              <span>Google Maps Business Listing</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <p className="flex items-center gap-1">
              <span>Crafted for Buea, Cameroon</span>
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
};
