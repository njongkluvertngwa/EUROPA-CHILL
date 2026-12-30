# EUROPA CHILL — Official Website

> **"Where Buea Comes to Chill, Dine & Shine, 24/7"**
> Premier 24-Hour Restaurant, Grill & Cocktail Lounge on Aya Avenue, Molyko, Buea, Cameroon (Plus Code: `573R+RC Buea`, directly opposite TFC Juice Bar near UB Junction).

---

## 🌟 Overview & Key Features

* **Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, FastAPI, SQLite.
* **Aesthetic Direction:** Obsidian charcoal (`#0D0D10`), warm espresso (`#161412`), champagne gold (`#D4AF37`), amber glow (`#F59E0B`), and botanical sage (`#2E5A44`).
* **Signature "Mirror-Mirror" Theme:** Reflective geometric accent walls, crystal statement chandeliers, and cozy velvet lounge booths.
* **Interactive 3-Zone Seating:**
  1. *The Main Air-Conditioned Mirror Lounge* (with 2 TV screens for football and the iconic **"Ring for a Smile"** service button)
  2. *The Intimate Upstairs Loft* (romantic date night & VIP seclusion)
  3. *The Open-Air Aya Ave Balcony* (mountain breeze from Mount Fako + Molyko nightlife terrace)
* **24/7 Culinary & Bar Menu:** Full filtering by category, search bar, dietary badges (`Chef's Signature`, `Vegan`, `Vegetarian`, `Late-Night Favorite`), item customization modal, and transparent pricing in **FCFA (XAF)**.
* **Smart "Pre-Order Before Arrival" & Delivery Flow:**
  - 3 Fulfillment modes: *Dine-In Pre-Order (Zero Wait)*, *Express Takeaway*, and *Buea Doorstep Delivery* (Molyko, UB Junction, Great Soppo, Mile 17, Bonduma, Clerks Quarters, Bokwango).
  - Cash/POS options and clearly labeled **MTN MoMo / Orange Money sandbox records**. Sandbox checkout does not contact providers, send prompts, or charge money.
  - WhatsApp order formatter and backend-generated order references.
* **Table Reservation Flow:** 24-hour service time picker, zone selection, instant WhatsApp dispatch, and `.ics` calendar file export.
* **Iconic "Ring for a Smile":** In-lounge interactive digital bell chime summoning the floor steward with dignified hospitality.
* **Local Business JSON-LD Schema:** Pre-configured for Google rich snippets with `openingHours: "Mo-Su 00:00-23:59"`, Cameroon phone numbers, and geo coordinates.

---

## ⚙️ Quick Customization via `src/config/siteConfig.ts`

All restaurant operational parameters, phone numbers, WhatsApp dispatch receivers, and photography URLs can be swapped in seconds without editing UI components:

```typescript
export const SITE_CONFIG = {
  contact: {
    whatsappNumber: "237670000000", // Change to active Cameroon WhatsApp number
    displayPhone: "+237 670-000-000",
    email: "concierge@europachill.com",
    // ...
  },
  mediaAssets: {
    heroBackground: "...",
    chandelierLounge: "...",
    mirrorWalls: "...",
    friedPlantainsAndWings: "...",
    riceAndShrimpsStew: "...",
    // ...
  },
  // Delivery zones, fees, payment options, etc.
};
```

---

## 🚀 Running the Project

```bash
# 1. Install dependencies
npm install

# 2. Run in development mode
npm run dev

# 3. Build for production
npm run build

# 4. Start production server
npm run start
```
The application will be live at `http://localhost:3000`.

## Payments and production readiness

The current MTN MoMo and Orange Money flow is a test-only placeholder. It must
not be treated as live payment processing: the backend does not call either
provider, and a sandbox transaction can never change an order to `PAID`.
Real settlement requires merchant onboarding and provider-specific credentials,
API configuration, verified callbacks/status checks, and deployment secrets.
Do not mark an order paid based on a browser redirect or user-submitted result.

SQLite is suitable for a single-instance deployment. For horizontal scaling,
move order, reservation, and payment records to a managed relational database
and use shared storage for rate limits and background work before running
multiple application instances.
