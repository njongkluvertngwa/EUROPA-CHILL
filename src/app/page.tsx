"use client";

import React from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ExperienceStory } from "@/components/ExperienceStory";
import { SeatingZones } from "@/components/SeatingZones";
import { MenuSection } from "@/components/MenuSection";
import { PreOrderDrawer } from "@/components/PreOrderDrawer";
import { ReservationModal } from "@/components/ReservationModal";
import { MirrorGallery } from "@/components/MirrorGallery";
import { GuestReviews } from "@/components/GuestReviews";
import { EventsSection } from "@/components/EventsSection";
import { LocationSection } from "@/components/LocationSection";
import { RingForASmileModal } from "@/components/RingForASmileModal";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-obsidian-950 text-ivory overflow-x-hidden">
      {/* Fixed Sticky Glassmorphic Navigation */}
      <Navbar />

      {/* Full-Viewport Hero with Live Status & Dual CTA */}
      <Hero />

      {/* The Europa Philosophy: Mirror-Mirror Walls & 24/7 Hospitality */}
      <ExperienceStory />

      {/* Choose Your Vibe: Interactive 3-Zone Seating Showcase */}
      <SeatingZones />

      {/* Filterable Culinary & Bar Menu with FCFA Pricing */}
      <MenuSection />

      {/* "Mirror, Mirror" Aesthetic Photo Gallery & Instagram Wall */}
      <MirrorGallery />

      {/* Guest Reviews & Hospitality Highlights */}
      <GuestReviews />

      {/* Events, Birthdays & Group Celebrations */}
      <EventsSection />

      {/* Location, Arrival & Parking Guide, Interactive Map */}
      <LocationSection />

      {/* Footer & JSON-LD Local Business Schema */}
      <Footer />

      {/* Interactive Global Modals & Drawers */}
      <PreOrderDrawer />
      <ReservationModal />
      <RingForASmileModal />
    </main>
  );
}
