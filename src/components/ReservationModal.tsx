"use client";

import React, { useState } from "react";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useCart } from "@/context/CartContext";
import { buildReservationWhatsAppUrl, generateReferenceCode } from "@/utils/helpers";
import { sanitizeInput, normalizeCameroonPhone } from "@/lib/security";
import { TableReservation } from "@/types";
import { 
  X, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Send, 
  Download
} from "lucide-react";

export const ReservationModal: React.FC = () => {
  const { isReservationOpen, setIsReservationOpen, selectedZoneForBooking } = useCart();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [time, setTime] = useState("08:00 PM (Dinner & Cocktails)");
  const [guests, setGuests] = useState(2);
  const [seatingZone, setSeatingZone] = useState(selectedZoneForBooking || "mirror-lounge");
  const [occasion, setOccasion] = useState("Dinner & Social Night Out");
  const [specialRequests, setSpecialRequests] = useState("");

  const [confirmedBooking, setConfirmedBooking] = useState<{
    reservation: TableReservation;
    bookingCode: string;
    whatsAppUrl: string;
  } | null>(null);

  if (!isReservationOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeInput(fullName, 100);
    const safePhone = normalizeCameroonPhone(phone);
    if (!safeName || !safePhone) {
      alert("Please provide your Name and a valid 9-digit Cameroon WhatsApp phone number.");
      return;
    }

    const reservationData: TableReservation = {
      fullName: safeName,
      phone: safePhone,
      email: sanitizeInput(email, 120),
      date: sanitizeInput(date, 20),
      time: sanitizeInput(time, 60),
      guests,
      seatingZone: sanitizeInput(seatingZone, 64),
      occasion: sanitizeInput(occasion, 80),
      specialRequests: sanitizeInput(specialRequests, 300),
    };

    let bookingCode = generateReferenceCode("EC-RES");
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reservationData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.booking_code) bookingCode = data.booking_code;
      }
    } catch {
      // Proceed gracefully
    }

    const whatsAppUrl = buildReservationWhatsAppUrl(reservationData);

    setConfirmedBooking({
      reservation: reservationData,
      bookingCode,
      whatsAppUrl,
    });

    window.open(whatsAppUrl, "_blank");
  };

  const handleDownloadCalendar = () => {
    if (!confirmedBooking) return;
    const res = confirmedBooking.reservation;
    const zoneName = SITE_CONFIG.zones.find((z) => z.id === res.seatingZone)?.name || res.seatingZone;

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Europa Chill Buea//Table Reservation//EN",
      "BEGIN:VEVENT",
      `SUMMARY:Dinner at Europa Chill (${zoneName})`,
      `DESCRIPTION:Table reserved for ${res.fullName} (${res.guests} guests). Booking Code: ${confirmedBooking.bookingCode}. Plus Code: 573R+RC Buea, Aya Ave Molyko opposite TFC Juice Bar.`,
      `LOCATION:Europa Chill, Aya Ave, Molyko, Buea, Cameroon`,
      `STATUS:CONFIRMED`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Europa-Chill-Reservation-${confirmedBooking.bookingCode}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/85 backdrop-blur-2xl animate-in fade-in duration-200">
      <div className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-obsidian-900 to-obsidian-950 border border-white/10 p-6 sm:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto text-ivory">
        
        {/* CLOSE BUTTON */}
        <button
          onClick={() => {
            setIsReservationOpen(false);
            setConfirmedBooking(null);
          }}
          className="absolute top-5 right-5 p-2 rounded-full text-ice-400 hover:text-ivory hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedBooking ? (
          /* SUCCESS SCREEN */
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emeraldSage-500/15 border border-emeraldSage-400/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emeraldSage-400" />
            </div>
            <span className="text-[10px] font-bold text-ice-300 uppercase tracking-widest">
              Reservation Confirmed
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1 mb-2">
              Your Table is Awaiting You
            </h3>
            <p className="text-xs text-ice-400 max-w-md mx-auto mb-6 font-light">
              Our reservation manager has received your booking details. We have also opened WhatsApp to confirm with the floor captain on duty.
            </p>

            {/* Booking Card */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-5 mb-6 text-left max-w-md mx-auto space-y-2.5 text-xs">
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-ice-400">Booking Reference:</span>
                <span className="font-mono font-bold text-champagne-400">{confirmedBooking.bookingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ice-400">Guest:</span>
                <span className="font-semibold text-ivory">{confirmedBooking.reservation.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ice-400">Date & Time:</span>
                <span className="text-ivory">{confirmedBooking.reservation.date} at {confirmedBooking.reservation.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ice-400">Party Size:</span>
                <span className="text-ivory">{confirmedBooking.reservation.guests} Guests</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ice-400">Seating Zone:</span>
                <span className="text-champagne-300 font-medium">
                  {SITE_CONFIG.zones.find((z) => z.id === confirmedBooking.reservation.seatingZone)?.name || confirmedBooking.reservation.seatingZone}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
              <button
                onClick={handleDownloadCalendar}
                className="flex-1 py-3 px-4 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-ivory text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-champagne-300" />
                <span>Save to Calendar (.ics)</span>
              </button>
              <a
                href={confirmedBooking.whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emeraldSage-500 to-emeraldSage-600 text-ivory text-xs font-bold flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Chat with Concierge</span>
              </a>
            </div>
          </div>
        ) : (
          /* RESERVATION FORM */
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <span className="text-xs font-semibold text-champagne-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hospitality Concierge</span>
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1">
                Reserve Your Spot at Europa Chill
              </h2>
              <p className="text-xs text-ice-400 mt-1 font-light">
                Select your preferred ambiance, arrival hour, and party size. Open 24/7 on Aya Ave.
              </p>
            </div>

            <div className="space-y-4">
              
              {/* SEATING ZONE SELECTOR */}
              <div>
                <label className="block text-xs font-semibold text-ice-300 uppercase tracking-wider mb-2">
                  1. Select Seating Zone
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SITE_CONFIG.zones.map((zone) => {
                    const isSelected = seatingZone === zone.id;
                    return (
                      <div
                        key={zone.id}
                        onClick={() => setSeatingZone(zone.id)}
                        className={`cursor-pointer p-3 rounded-xl border transition-all text-left ${
                          isSelected
                            ? "bg-white/10 border-white/30 text-ivory shadow-sm"
                            : "bg-white/[0.02] border-white/5 text-ice-400 hover:border-white/15"
                        }`}
                      >
                        <span className="block text-[10px] font-bold text-champagne-400 uppercase">{zone.badge}</span>
                        <span className="font-semibold text-xs text-ivory block mt-0.5">{zone.name}</span>
                        <span className="text-[10px] text-ice-400 block mt-1">{zone.capacity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* DATE, TIME & GUEST COUNT */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                    Time (24-Hour Service)
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30"
                  >
                    <option value="08:00 AM (Morning Breakfast)">08:00 AM (Morning Breakfast)</option>
                    <option value="11:30 AM (Brunch & Coffee)">11:30 AM (Brunch & Coffee)</option>
                    <option value="01:00 PM (Lunch & Cool AC)">01:00 PM (Lunch & Cool AC)</option>
                    <option value="04:00 PM (Afternoon Lounge)">04:00 PM (Afternoon Lounge)</option>
                    <option value="06:30 PM (Sunset Balcony)">06:30 PM (Sunset Balcony)</option>
                    <option value="08:00 PM (Dinner & Cocktails)">08:00 PM (Dinner & Cocktails)</option>
                    <option value="10:00 PM (Late-Night Lounge)">10:00 PM (Late-Night Lounge)</option>
                    <option value="12:00 AM (Midnight Vibes)">12:00 AM (Midnight Vibes)</option>
                    <option value="02:30 AM (Overnight Chill)">02:30 AM (Overnight Chill)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                    Guests
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30"
                  >
                    <option value={1}>1 Guest (Solo Dining)</option>
                    <option value={2}>2 Guests (Table for Two)</option>
                    <option value={3}>3 Guests</option>
                    <option value={4}>4 Guests (Standard Booth)</option>
                    <option value={6}>6 Guests (Group)</option>
                    <option value={8}>8 Guests (Fiesta Table)</option>
                    <option value={12}>12+ Guests (VIP / Celebration)</option>
                  </select>
                </div>
              </div>

              {/* OCCASION */}
              <div>
                <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                  Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30"
                >
                  <option value="Romantic Date Night">Romantic Date Night (Loft Candlelight)</option>
                  <option value="Birthday Celebration">Birthday Celebration</option>
                  <option value="Graduation Dinner">UB / University Graduation Dinner</option>
                  <option value="Football Match Viewing">Premier League / Champions League Match</option>
                  <option value="Business Lunch & Wi-Fi">Business Meeting / Remote Work</option>
                  <option value="Dinner & Social Night Out">Casual Dining & Cocktails</option>
                  <option value="Late-Night Chill">Late-Night Chill (Post-Midnight)</option>
                </select>
              </div>

              {/* CONTACT DETAILS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Divine Ndip"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30 placeholder-ice-400/30"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                    WhatsApp Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +237 670000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30 placeholder-ice-400/30"
                  />
                </div>
              </div>

              {/* SPECIAL REQUESTS */}
              <div>
                <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
                  Special Arrangements or Table Preferences (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Need high chair, champagne on ice, anniversary flowers, booth near TV..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30 placeholder-ice-400/30"
                />
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-ivory font-semibold text-sm tracking-wide shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 text-champagne-300" />
                  <span>Confirm Table with WhatsApp Concierge</span>
                </button>
                <p className="text-[10px] text-center text-ice-400 mt-2 font-light">
                  No advance reservation fees required. Instant confirmation via WhatsApp.
                </p>
              </div>

            </div>
          </form>
        )}

      </div>
    </div>
  );
};
