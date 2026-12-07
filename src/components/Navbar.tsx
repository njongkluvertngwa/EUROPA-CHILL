"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { 
  Sparkles, 
  ShoppingBag, 
  Calendar, 
  Menu as MenuIcon, 
  X, 
  Clock, 
  PhoneCall, 
  MapPin, 
  BellRing
} from "lucide-react";

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems, setIsDrawerOpen, setIsReservationOpen, setIsRingSmileOpen } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Experience", href: "#experience" },
    { label: "Seating Zones", href: "#zones" },
    { label: "Menu & Grill", href: "#menu" },
    { label: "Pre-Order Ahead", href: "#preorder" },
    { label: "Gallery", href: "#gallery" },
    { label: "Find Us", href: "#location" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#100b13]/75 backdrop-blur-2xl border-b border-[#f3d8a0]/15 shadow-[0_18px_60px_rgba(0,0,0,0.28)] py-3"
          : "bg-gradient-to-b from-[#09080d]/85 via-[#09080d]/35 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          
          {/* LOGO */}
          <Link href="/" className="group flex items-center gap-3">
            <div className="glass-panel relative w-10 h-10 rounded-full flex items-center justify-center group-hover:border-[#f3d8a0]/40 group-hover:scale-105 transition-all">
              <Sparkles className="w-4 h-4 text-champagne-300" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-ivory flex items-center gap-1.5">
                EUROPA <span className="text-champagne-400 font-sans tracking-widest text-lg sm:text-xl font-light">CHILL</span>
              </span>
              <span className="text-[10px] tracking-widest uppercase text-ice-400/80 font-sans -mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emeraldSage-400 inline-block animate-ping"></span>
                Buea • 24/7 Restaurant & Lounge
              </span>
            </div>
          </Link>

          {/* DESKTOP LIVE STATUS BADGE (Cold & Light) */}
          <div className="glass-panel hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs text-ice-200">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emeraldSage-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emeraldSage-400"></span>
            </span>
            <span className="font-semibold tracking-wide text-ivory">OPEN 24/7</span>
            <span className="text-white/20">•</span>
            <span className="text-ice-400 text-[11px]">NOW SERVING IN BUEA</span>
          </div>

          {/* DESKTOP NAV LINKS */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3 py-2 text-xs xl:text-sm font-medium text-ice-300 hover:text-ivory hover:bg-white/[0.04] rounded-lg transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* ACTION BUTTONS */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Ring For a Smile quick button */}
            <button
              onClick={() => setIsRingSmileOpen(true)}
              title="At your table? Ring for a smile!"
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-full bg-white/[0.03] border border-white/10 text-ice-300 hover:text-ivory hover:border-white/20 transition-all"
            >
              <BellRing className="w-3.5 h-3.5 text-champagne-400" />
              <span className="hidden xl:inline">Ring for a Smile</span>
            </button>

            {/* Cart / Pre-Order Trigger */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/25 text-ivory text-xs sm:text-sm font-medium transition-all group"
              aria-label="View pre-order cart"
            >
              <ShoppingBag className="w-4 h-4 text-ice-200 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Pre-Order</span>
              {totalItems > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-champagne-500 text-obsidian-950 font-bold text-[10px] min-w-[18px] text-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Book a Table Solid CTA (Cold Light Contrast) */}
            <button
              onClick={() => setIsReservationOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-ivory font-medium text-xs sm:text-sm shadow-sm hover:scale-[1.02] transition-all"
            >
              <Calendar className="w-3.5 h-3.5 text-champagne-300" />
              <span>Book Table</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-ice-300 hover:text-ivory hover:bg-white/5 transition-all"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* MOBILE DROPDOWN MENU */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-5 rounded-2xl bg-obsidian-900/95 border border-white/10 backdrop-blur-2xl shadow-2xl animate-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-xs text-ivory">
                <span className="w-2 h-2 rounded-full bg-emeraldSage-400 animate-ping"></span>
                <span className="font-semibold">OPEN 24/7 NOW</span>
              </div>
              <span className="text-[11px] text-ice-400">Aya Ave, Molyko</span>
            </div>

            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-ice-200 hover:text-ivory hover:bg-white/5 transition-all flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span className="text-ice-400 text-xs">→</span>
                </a>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-2.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsRingSmileOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-ice-300 text-xs font-semibold"
              >
                <BellRing className="w-4 h-4 text-champagne-400" />
                <span>"Ring for a Smile" Table Service</span>
              </button>

              <div className="flex gap-2">
                <a
                  href={`tel:${SITE_CONFIG.contact.displayPhone}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-white/10 text-ivory text-xs font-medium bg-white/[0.02]"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-champagne-400" />
                  <span>Call Us</span>
                </a>
                <a
                  href={SITE_CONFIG.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-white/10 text-ivory text-xs font-medium bg-white/[0.02]"
                >
                  <MapPin className="w-3.5 h-3.5 text-champagne-400" />
                  <span>Directions</span>
                </a>
              </div>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
