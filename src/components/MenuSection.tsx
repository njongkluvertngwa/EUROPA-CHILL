"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { MENU_ITEMS, MENU_CATEGORIES } from "@/data/menuData";
import { MenuItem, MenuCategory, DietaryBadge } from "@/types";
import { useCart } from "@/context/CartContext";
import { formatFCFA } from "@/utils/helpers";
import { 
  Search, 
  Sparkles, 
  Plus, 
  Check, 
  Clock, 
  X, 
  Info, 
  SlidersHorizontal,
  Flame
} from "lucide-react";

export const MenuSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBadgeFilter, setSelectedBadgeFilter] = useState<string>("all");
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedCustomOptions, setSelectedCustomOptions] = useState<Record<string, string>>({});
  const [specialInstructions, setSpecialInstructions] = useState("");

  const { addItem } = useCart();

  const badgeFilters = [
    { id: "all", label: "All Items" },
    { id: "Chef's Signature", label: "Chef's Signature" },
    { id: "Vegan", label: "100% Vegan" },
    { id: "Vegetarian", label: "Vegetarian" },
    { id: "Late-Night Favorite", label: "Late-Night Favorite" },
    { id: "Best Seller", label: "Best Seller" },
  ];

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCategory = activeCategory === "all" || item.category === activeCategory;
      const matchesBadge = selectedBadgeFilter === "all" || item.badges.includes(selectedBadgeFilter as DietaryBadge);
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesBadge && matchesSearch;
    });
  }, [activeCategory, selectedBadgeFilter, searchQuery]);

  const handleOpenCustomizer = (item: MenuItem) => {
    const defaults: Record<string, string> = {};
    if (item.customizations) {
      item.customizations.forEach((c) => {
        if (c.options.length > 0) {
          defaults[c.name] = c.options[0].label;
        }
      });
    }
    setSelectedCustomOptions(defaults);
    setSpecialInstructions("");
    setCustomizingItem(item);
  };

  const handleAddCustomizedToCart = () => {
    if (!customizingItem) return;
    addItem(customizingItem, 1, selectedCustomOptions, specialInstructions);
    setCustomizingItem(null);
  };

  return (
    <section id="menu" className="site-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="section-eyebrow mb-3">
            <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
            <span>24/7 Culinary & Bar Experience</span>
          </div>
          <h2 className="section-title mb-4">
            Curated Dining & Bar Menu
          </h2>
          <p className="section-intro">
            Prepared fresh around the clock. Authentic Cameroon coastal flavors, late-night flame grills, plant-forward vegan creations, and artisanal cocktails priced transparently in FCFA.
          </p>
        </div>

        {/* SEARCH & FILTERS BAR */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8 p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-md">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-ice-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search plantains, wings, cocktails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-11 w-full pl-10 pr-12 py-2.5 rounded-xl bg-obsidian-900 border border-white/10 text-ivory text-sm placeholder-ice-400/60 focus:outline-none focus:border-champagne-400/50 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-11 min-w-11 flex items-center justify-center text-ice-300 hover:text-ivory"
                aria-label="Clear menu search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dietary Badge Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {badgeFilters.map((badge) => (
              <button
                key={badge.id}
                onClick={() => setSelectedBadgeFilter(badge.id)}
                className={`min-h-11 whitespace-nowrap px-3.5 rounded-full text-xs font-medium transition-all ${
                  selectedBadgeFilter === badge.id
                    ? "bg-gold-500 text-white font-semibold border border-gold-500"
                    : "bg-white/[0.02] text-ice-300 hover:text-ivory border border-white/10"
                }`}
              >
                {badge.label}
              </button>
            ))}
          </div>
        </div>

        {/* CATEGORY TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 border-b border-white/10 scrollbar-none">
          {MENU_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as MenuCategory)}
                className={`min-h-11 whitespace-nowrap px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                  isActive
                    ? "bg-gold-500 text-white border border-gold-500 shadow-champagne-soft"
                    : "bg-white/[0.02] text-ice-300 hover:text-ivory hover:bg-white/[0.05] border border-white/10"
                }`}
              >
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* MENU ITEMS GRID */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl bg-white/[0.02] border border-white/10">
            <Info className="w-9 h-9 text-ice-400 mx-auto mb-3 opacity-60" />
            <h3 className="font-serif text-xl font-bold text-ivory mb-1">No items found</h3>
            <p className="text-sm text-ice-400 max-w-md mx-auto font-light">
              No menu items matched "{searchQuery}". Try selecting another category or resetting the filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedBadgeFilter("all");
                setActiveCategory("all");
              }}
              className="button-secondary mt-4 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="glass-card group rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Item Image with Badges */}
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-4 border border-white/10 bg-obsidian-900">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent" />
                    
                    {/* Dietary Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 max-w-[80%]">
                      {item.badges.slice(0, 2).map((b) => (
                        <span
                          key={b}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold backdrop-blur-md shadow-sm ${
                            b === "Chef's Signature"
                              ? "bg-white/20 text-ivory border border-white/30"
                              : b === "Vegan"
                              ? "bg-emeraldSage-500/80 text-white"
                              : b === "Late-Night Favorite"
                              ? "bg-champagne-600/80 text-white"
                              : "bg-obsidian-950/80 text-ice-300 border border-white/10"
                          }`}
                        >
                          {b}
                        </span>
                      ))}
                    </div>

                    {/* Prep Time */}
                    {item.preparationTime && (
                      <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-obsidian-950/85 backdrop-blur-md border border-white/10 text-[10px] text-ice-300 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 text-ice-400" />
                        <span>{item.preparationTime}</span>
                      </div>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-serif text-lg font-bold text-ivory group-hover:text-champagne-300 transition-colors mb-2">
                    {item.name}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-ice-400 font-light leading-relaxed mb-4 line-clamp-3">
                    {item.description}
                  </p>

                  {/* Serving Size & Spice */}
                  <div className="flex items-center gap-3 text-[11px] text-ice-400 mb-4">
                    {item.servingSize && (
                      <span className="text-ice-300">{item.servingSize}</span>
                    )}
                    {item.spiceLevel !== undefined && item.spiceLevel > 0 && (
                      <span className="flex items-center gap-0.5 text-champagne-400">
                        <Flame className="w-3 h-3" />
                        {item.spiceLevel === 1 ? "Mild" : item.spiceLevel === 2 ? "Spicy" : "Extra Fiery"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer: Price & Add to Cart */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-ice-400 uppercase tracking-wider">Price</span>
                    <span className="font-serif text-lg sm:text-xl font-bold text-ivory">
                      {formatFCFA(item.price)}
                    </span>
                  </div>

                  {item.customizations && item.customizations.length > 0 ? (
                    <button
                      onClick={() => handleOpenCustomizer(item)}
                      className="button-secondary text-xs"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-ice-400" />
                      <span>Customize</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => addItem(item, 1)}
                      className="button-primary text-xs"
                    >
                      <Plus className="w-3.5 h-3.5 text-champagne-300" />
                      <span>Pre-Order</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* ITEM CUSTOMIZATION MODAL */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-950/85 backdrop-blur-2xl animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl bg-obsidian-900 border border-white/15 p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto text-ivory">
            
            <button
              type="button"
              onClick={() => setCustomizingItem(null)}
              aria-label="Close customization"
              className="absolute top-5 right-5 p-2 rounded-full text-ice-400 hover:text-ivory hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-semibold text-champagne-400 uppercase tracking-widest">
              Customize Your Dish
            </span>
            <h3 className="font-serif text-2xl font-bold text-ivory mt-1 mb-2">
              {customizingItem.name}
            </h3>
            <p className="text-xs text-ice-400 mb-6 font-light">
              {customizingItem.description}
            </p>

            {/* Customization Options */}
            {customizingItem.customizations?.map((group) => (
              <div key={group.name} className="mb-6">
                <label className="block text-xs font-bold text-ice-300 uppercase tracking-wider mb-2.5">
                  {group.name}
                </label>
                <div className="space-y-2" role="group" aria-label={group.name}>
                  {group.options.map((option) => {
                    const isSelected = selectedCustomOptions[group.name] === option.label;
                    return (
                      <button
                        type="button"
                        key={option.label}
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelectedCustomOptions((prev) => ({
                            ...prev,
                            [group.name]: option.label,
                          }))
                        }
                        className={`min-h-11 w-full cursor-pointer p-3 rounded-xl border flex items-center justify-between text-xs sm:text-sm transition-all ${
                          isSelected
                            ? "bg-white/10 border-white/30 text-ivory font-medium"
                            : "bg-white/[0.02] border-white/10 text-ice-400 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? "border-white bg-white" : "border-white/20"
                          }`}>
                            {isSelected && <Check className="w-2.5 h-2.5 text-obsidian-950 font-bold" />}
                          </div>
                          <span>{option.label}</span>
                        </div>
                        {option.extraPrice > 0 && (
                          <span className="text-champagne-400 font-semibold">
                            +{formatFCFA(option.extraPrice)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Special Instructions */}
            <div className="mb-6">
              <label htmlFor="menu-special-instructions" className="block text-xs font-bold text-ice-300 uppercase tracking-wider mb-2">
                Special Kitchen Instructions (Optional)
              </label>
              <textarea
                id="menu-special-instructions"
                rows={2}
                placeholder="e.g. Extra pepper on the side, well done plantains, no onions..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="w-full p-3 rounded-xl bg-obsidian-850 border border-white/10 text-ivory text-xs sm:text-sm focus:outline-none focus:border-white/30 placeholder-ice-400/30"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex flex-col">
                <span className="text-[10px] text-ice-400 uppercase">Base Price</span>
                <span className="font-serif text-xl font-bold text-ivory">
                  {formatFCFA(customizingItem.price)}
                </span>
              </div>
              <button
                onClick={handleAddCustomizedToCart}
                className="button-primary text-xs sm:text-sm"
              >
                <span>Add to Pre-Order Tray</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </section>
  );
};
