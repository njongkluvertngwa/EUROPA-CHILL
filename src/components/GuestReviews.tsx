"use client";

import React from "react";
import Image from "next/image";
import { REVIEWS_DATA } from "@/data/reviewsData";
import { SITE_CONFIG } from "@/config/siteConfig";
import { 
  Star, 
  Quote, 
  CheckCircle2, 
  Sparkles, 
  MapPin,
  ExternalLink
} from "lucide-react";

export const GuestReviews: React.FC = () => {
  return (
    <section className="py-24 bg-obsidian-950 relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-ice-300 text-xs font-semibold uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
            <span>Community Voices</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ivory mb-4">
            Buea's Highest Rated Nightlife & Dining
          </h2>
          <p className="text-ice-400 text-sm sm:text-base leading-relaxed font-light">
            Rated 4.9 Stars across over 380+ patrons. Hear what university scholars, late-night revelers, foodies, and couples say about their time at Europa Chill.
          </p>

          {/* Aggregate Star Summary & Google Link */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2.5 p-2 px-4 rounded-full bg-white/[0.03] border border-white/10">
              <div className="flex items-center text-champagne-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-champagne-400 text-champagne-400" />
                ))}
              </div>
              <span className="text-xs font-bold text-ivory">4.9 / 5.0</span>
              <span className="text-white/20">•</span>
              <span className="text-[11px] text-ice-400">380+ Verified Reviews</span>
            </div>

            <a
              href={SITE_CONFIG.location.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-ice-200 transition-all font-medium"
            >
              <span>Read on Google Maps</span>
              <ExternalLink className="w-3 h-3 text-ice-400" />
            </a>
          </div>
        </div>

        {/* REVIEW CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {REVIEWS_DATA.map((review) => (
            <div
              key={review.id}
              className="rounded-3xl bg-gradient-to-b from-obsidian-900 to-obsidian-950 border border-white/10 p-6 sm:p-7 flex flex-col justify-between shadow-chill-subtle relative hover:border-white/20 transition-all duration-300"
            >
              <div>
                {/* Top: Stars & Quote Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center text-champagne-400">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-champagne-400 text-champagne-400" />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-white/15" />
                </div>

                {/* Highlight Title */}
                <h4 className="font-serif text-base sm:text-lg font-bold text-ivory mb-2 leading-snug">
                  "{review.highlight}"
                </h4>

                {/* Comment Body */}
                <p className="text-xs sm:text-sm text-ice-400 leading-relaxed font-light mb-6">
                  {review.comment}
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full overflow-hidden border border-white/15 shrink-0">
                  <Image
                    src={review.avatar}
                    alt={review.author}
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs sm:text-sm text-ivory">{review.author}</span>
                    {review.verified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emeraldSage-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-ice-400 font-light">
                    <MapPin className="w-2.5 h-2.5 text-champagne-400" />
                    <span>{review.location}</span>
                    {review.zoneDined && (
                      <>
                        <span>•</span>
                        <span className="text-ice-300">{review.zoneDined}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
