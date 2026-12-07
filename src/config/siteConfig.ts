/**
 * EUROPA CHILL - CENTRALIZED SITE CONFIGURATION
 * 
 * Manage restaurant operational details, media assets, WhatsApp concierge,
 * Fapshi Cameroon payment gateway parameters, and brand information in one place.
 */

export const SITE_CONFIG = {
  brand: {
    name: "EUROPA CHILL",
    legalName: "Europa Chill Restaurant, Grill & Cocktail Lounge",
    tagline: "Where Buea Comes to Chill, Dine & Shine, 24/7",
    domain: "europachill.com",
    establishedYear: "2023",
    rating: 4.9,
    reviewsCount: 380,
    currency: "FCFA",
    currencyCode: "XAF",
    heroHeadline: "Savor the Night. Own the Vibe. 24 Hours in Buea.",
    heroSubheadline:
      "From golden Fried Plantains & Crispy Chicken Wings to signature cocktails under the chandeliers—experience Molyko's premier dining, grill, and late-night lounge on Aya Avenue.",
  },

  /**
   * Primary Contact & WhatsApp Concierge
   * Orders, Pre-orders, and Reservations are wired directly to this number.
   * Format: International number without '+' or spaces (e.g., '2376XXXXXXXX')
   */
  contact: {
    whatsappNumber: "237670000000", // Standard Cameroon format (Swappable)
    displayPhone: "+237 670-000-000",
    secondaryPhone: "+237 690-000-000",
    email: "concierge@europachill.com",
    instagram: "@europachillbuea",
    facebook: "EuropaChillBuea",
    tiktok: "@europachill",
    snapchat: "europachill",
  },

  /**
   * Fapshi Payment Gateway Display Metadata (Cameroon MoMo & Orange Money)
   * Note: All Fapshi API keys and secrets are stored strictly in the Python backend (.env).
   */
  fapshi: {
    enabled: true,
    merchantName: "Europa Chill Buea",
    supportedCurrencies: ["XAF"],
    supportedMethods: ["MTN Mobile Money", "Orange Money"],
  },

  /**
   * Location & Google Business Specifics
   */
  location: {
    street: "Aya Avenue (Opposite TFC Juice Bar, near UB Junction)",
    neighborhood: "Molyko",
    city: "Buea",
    region: "South West Region",
    country: "Cameroon",
    plusCode: "573R+RC Buea",
    googleMapsUrl: "https://maps.app.goo.gl/uJbeh1AjLhu7RJLB8",
    googleBusinessPlaceId: "0x106131763c074431:0x302bb2154fae3b7c",
    googleMapsEmbedSrc: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3979.7997381254884!2d9.2882583!3d4.153775!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x106131763c074431%3A0x302bb2154fae3b7c!2sEUROPA%20CHILL!5e0!3m2!1sen!2scm!4v1700000000000!5m2!1sen!2scm",
    coordinates: {
      lat: 4.1545,
      lng: 9.2911,
    },
    parkingInfo: "Convenient guest drop-off bay directly on Aya Ave. Security-monitored street and nearby secured parking for evening diners.",
    landmarks: "Directly opposite TFC Juice Bar, 200m from University of Buea (UB) Junction.",
  },

  /**
   * Operating Hours & Live Status
   */
  hours: {
    is24Hours: true,
    displayHours: "Open 24 Hours • 7 Days a Week (Mon – Sun)",
    kitchen24Hours: true,
    barHours: "24/7 (Cocktails, Beers, Spirits & Wine)",
    happyHourText: "Daily Golden Hour Cocktail Specials: 5:00 PM – 8:00 PM",
  },

  /**
   * Media Assets (Curated Photography mirroring Europa Chill's Google Business Gallery)
   * High-definition, cold-and-light toned imagery matching real-time ambiance.
   */
  mediaAssets: {
    // Ambient Lounge & Chandeliers
    heroBackground: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=80",
    chandelierLounge: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=1200&q=80",
    // Iconic Mirror-Mirror Selfie Walls
    mirrorWalls: "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?auto=format&fit=crop&w=1200&q=80",
    // Intimate Upstairs Loft
    upstairsLoft: "https://images.unsplash.com/photo-1560624052-449f5ddf0c31?auto=format&fit=crop&w=1200&q=80",
    // Aya Avenue Open-Air Balcony Terrace
    balconyTerrace: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
    // Fresh House Food
    friedPlantainsAndWings: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=1000&q=80",
    riceAndShrimpsStew: "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1000&q=80",
    molykoFlameGrilledPlatter: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80",
    grilledBarFish: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1000&q=80",
    allYouCanEatFeast: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80",
    veganNdoleDish: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80",
    // Cocktails & Drinks
    cocktailPour: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=80",
    espressoMartini: "https://images.unsplash.com/photo-1545438102-799c3991ffb2?auto=format&fit=crop&w=1000&q=80",
    coffeeAndDessert: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=80",
  },

  /**
   * Seating Zones Details
   */
  zones: [
    {
      id: "mirror-lounge",
      name: "The Main Air-Conditioned Mirror Lounge",
      subtitle: "Geometric Box-Panels, Photo Mirrors & TV Lounge",
      description:
        "The beating heart of EUROPA CHILL. Plush sofas, statement crystal chandeliers, iconic 'Mirror-Mirror' textured selfie walls, and two crystal-clear 75\" screens broadcasting Premier League, Champions League, and Afrobeat visuals. Complete with our signature 'Ring for a Smile' attentive table service button.",
      capacity: "1 – 40 Guests",
      vibe: "Lively, Cosmopolitan & Photogenic",
      features: [
        "Full Ice-Cold Air Conditioning",
        "Iconic Geometric Mirror Walls for Flattering Selfies",
        "2 Ultra-HD TV Screens for Live Football",
        "'Ring for a Smile' Instant Waiter Call Chime",
        "Deep Velvet Lounge Sofas & Ambient Chandeliers",
      ],
      image: "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?auto=format&fit=crop&w=1200&q=80",
      badge: "Most Photogenic",
    },
    {
      id: "upstairs-loft",
      name: "The Intimate Upstairs Loft",
      subtitle: "Dimmed Chandeliers & VIP Lounge Seating",
      description:
        "Elevate your evening above the room. Purposely dimmed, warm amber illumination tailored for romantic candlelit dates, celebratory toasts, quiet business dinners, and VIP gatherings where privacy and elegance take precedence.",
      capacity: "2 – 24 Guests",
      vibe: "Romantic, Intimate & Mood-Lit",
      features: [
        "Warm Low-Light Amber Chandelier Accents",
        "Bespoke Romantic Date Setup Available",
        "Dedicated VIP Waiter Service",
        "Plush Corner Booths & Curated Wine Cellar",
        "Quiet Acoustic Atmosphere",
      ],
      image: "https://images.unsplash.com/photo-1560624052-449f5ddf0c31?auto=format&fit=crop&w=1200&q=80",
      badge: "Date Night Favorite",
    },
    {
      id: "aya-balcony",
      name: "The Open-Air Aya Ave Balcony",
      subtitle: "Terrace Overlooking Molyko Nightlife",
      description:
        "Perch above Buea's most vibrant avenue. Fresh mountain breezes descending from Mount Fako paired with panoramic views of the buzzing Molyko nightlife. Perfect for evening cocktail pitchers, grilled platters, and social laughter.",
      capacity: "2 – 30 Guests",
      vibe: "Breezy, Social & Energetic",
      features: [
        "Al Fresco Mountain Air from Mount Cameroon",
        "Direct Overlook of Aya Ave & Nightlife Vibe",
        "Late-Night Cocktail & Grill Terrace",
        "Smokers & Social Groups Friendly",
        "High-Top Wooden Cocktail Tables & Bar Stools",
      ],
      image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
      badge: "Best Night View",
    },
  ],

  /**
   * Delivery Neighborhoods in Buea with flat rate (FCFA)
   */
  deliveryNeighborhoods: [
    { id: "molyko", name: "Molyko (Aya Ave, UB Junction, Checkpoint)", fee: 500, estTime: "15 - 25 mins" },
    { id: "ub-junction", name: "UB Junction & Dirty South Campus Area", fee: 500, estTime: "15 - 25 mins" },
    { id: "bonduma", name: "Bonduma & Sandpit", fee: 1000, estTime: "25 - 35 mins" },
    { id: "great-soppo", name: "Great Soppo & Clerks Quarters", fee: 1000, estTime: "30 - 40 mins" },
    { id: "mile-17", name: "Mile 17 & Motor Park Hub", fee: 1000, estTime: "25 - 35 mins" },
    { id: "bokwango", name: "Bokwango & Bova", fee: 1500, estTime: "35 - 50 mins" },
    { id: "buea-town", name: "Buea Town & Government Station", fee: 1500, estTime: "35 - 45 mins" },
  ],

  /**
   * Payment Methods accepted at Europa Chill
   */
  paymentMethods: [
    { 
      id: "fapshi-momo", 
      name: "MTN Mobile Money (Fapshi Gateway)", 
      badge: "Instant USSD Push", 
      icon: "Smartphone",
      isOnlineGateway: true,
      provider: "fapshi",
    },
    { 
      id: "fapshi-orange", 
      name: "Orange Money (Fapshi Gateway)", 
      badge: "Instant USSD Push", 
      icon: "Zap",
      isOnlineGateway: true,
      provider: "fapshi",
    },
    { 
      id: "nfc", 
      name: "NFC Contactless / Visa Card", 
      badge: "At Counter or POS", 
      icon: "CreditCard",
      isOnlineGateway: false,
    },
    { 
      id: "cash", 
      name: "Cash on Delivery / Dine-in", 
      badge: "FCFA Exact Change", 
      icon: "Banknote",
      isOnlineGateway: false,
    },
  ],

  /**
   * Amenities & Facilities
   */
  amenities: [
    { title: "24/7 Silent Generator Backup", desc: "Heavy-duty backup generator guarantees cold drinks, live football, and lights even during city grid outages." },
    { title: "High-Speed Guest Wi-Fi", desc: "Reliable fiber internet for patrons, digital nomads, and instant social uploads." },
    { title: "Wheelchair Accessible Restroom", desc: "Clean, modern, ground-floor accessibility for all guests and families." },
    { title: "High Chairs & Kids Menu", desc: "Family-friendly dining options and comfortable seating for little ones." },
    { title: "Football & Entertainment", desc: "Two 75-inch screens tuned to high-stakes football leagues and Afrobeat videos." },
    { title: "Signature 'Ring for a Smile'", desc: "One-touch bedside-style electronic service call for prompt, dignified waiter attention." },
  ],
};
