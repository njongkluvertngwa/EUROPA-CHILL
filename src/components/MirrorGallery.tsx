"use client";

import React, { useState } from "react";
import Image from "next/image";
import { GALLERY_PHOTOS } from "@/data/galleryData";
import { GalleryPhoto } from "@/types";
import { SITE_CONFIG } from "@/config/siteConfig";
import { 
  Sparkles, 
  Camera, 
  X, 
  ZoomIn, 
  Share2, 
  Check, 
  Heart,
  ExternalLink,
  MapPin,
  Image as ImageIcon
} from "lucide-react";
import { InstagramIcon } from "@/components/SocialIcons";

export const MirrorGallery: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [copiedHashtag, setCopiedHashtag] = useState(false);

  const filters = [
    { id: "all", label: "All Gallery" },
    { id: "mirrors", label: "Mirror-Mirror Walls" },
    { id: "vibes", label: "Lounge & Chandeliers" },
    { id: "food", label: "Sizzling Kitchen" },
    { id: "cocktails", label: "Bar Alchemy" },
    { id: "balcony", label: "Balcony Nights" },
  ];

  const filteredPhotos = GALLERY_PHOTOS.filter(
    (photo) => activeFilter === "all" || photo.category === activeFilter
  );

  const handleCopyHashtag = () => {
    navigator.clipboard.writeText("#EuropaChillBuea");
    setCopiedHashtag(true);
    setTimeout(() => setCopiedHashtag(false), 2000);
  };

  return (
    <section id="gallery" className="py-24 bg-obsidian-950 relative overflow-hidden border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-ice-300 text-xs font-semibold uppercase tracking-widest mb-3">
            <Camera className="w-3.5 h-3.5 text-champagne-400" />
            <span>Buea's Most Photogenic Interior</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ivory mb-4">
            The "Mirror-Mirror" Gallery
          </h2>
          <p className="text-ice-400 text-sm sm:text-base leading-relaxed font-light">
            Our geometric reflective box-walls and warm statement chandeliers are purpose-designed for flattering selfies, dinner dates, and aesthetic photo memories on Aya Avenue.
          </p>

          {/* GOOGLE BUSINESS REAL-TIME GALLERY BANNER */}
          <div className="mt-6 p-4 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3 text-left max-w-2xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-champagne-400" />
              </div>
              <div>
                <span className="text-xs font-semibold text-ivory block">
                  Google Business Live Photo Gallery
                </span>
                <span className="text-[11px] text-ice-400">
                  Real-time photo uploads from diners & visitors at UB Junction
                </span>
              </div>
            </div>

            <a
              href={SITE_CONFIG.location.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-ivory text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5 text-champagne-400" />
              <span>Explore Google Gallery</span>
              <ExternalLink className="w-3 h-3 text-ice-400" />
            </a>
          </div>

          {/* Social Media Hashtag Pill */}
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-obsidian-900 border border-white/10 text-xs text-ivory">
            <InstagramIcon className="w-3.5 h-3.5 text-ice-300" />
            <span className="font-mono text-champagne-400 font-bold">#EuropaChillBuea</span>
            <button
              onClick={handleCopyHashtag}
              className="ml-2 text-[10px] text-ice-400 hover:text-ivory underline"
            >
              {copiedHashtag ? "Copied!" : "Copy Tag"}
            </button>
          </div>
        </div>

        {/* FILTER BUTTONS */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                activeFilter === filter.id
                  ? "bg-white/15 text-ivory border border-white/30 font-semibold"
                  : "bg-white/[0.02] text-ice-400 hover:text-ivory border border-white/5"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* MASONRY PHOTO GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPhotos.map((photo) => (
            <div
              key={photo.id}
              onClick={() => setLightboxPhoto(photo)}
              className="cursor-pointer group relative rounded-2xl overflow-hidden border border-white/10 aspect-[4/3] bg-obsidian-900 shadow-chill-subtle hover:border-white/25 transition-all duration-300 hover:-translate-y-1"
            >
              <Image
                src={photo.imageUrl}
                alt={photo.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 filter brightness-95 group-hover:brightness-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
              
              {/* Zoom Indicator */}
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-obsidian-950/70 border border-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md">
                <ZoomIn className="w-4 h-4 text-ice-200" />
              </div>

              {/* Title & Caption */}
              <div className="absolute bottom-4 left-4 right-4 text-left">
                <h4 className="font-serif text-base font-bold text-ivory group-hover:text-champagne-300 transition-colors">
                  {photo.title}
                </h4>
                <p className="text-[11px] text-ice-400 line-clamp-1 mt-0.5">
                  {photo.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* LIGHTBOX MODAL */}
      {lightboxPhoto && (
        <div 
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/95 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-3xl overflow-hidden border border-white/15 bg-obsidian-900 shadow-2xl"
          >
            <button
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-obsidian-950/80 text-ivory hover:text-white border border-white/20 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full">
              <Image
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.title}
                fill
                priority
                className="object-cover object-center"
              />
            </div>

            <div className="p-5 sm:p-6 bg-obsidian-950 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-ivory">
                  {lightboxPhoto.title}
                </h3>
                <p className="text-xs sm:text-sm text-ice-400 mt-1 font-light">
                  {lightboxPhoto.caption}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-champagne-400 font-mono">
                  #EuropaChillBuea
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
