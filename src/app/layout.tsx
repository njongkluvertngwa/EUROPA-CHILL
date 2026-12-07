import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { SITE_CONFIG } from "@/config/siteConfig";

export const metadata: Metadata = {
  title: "EUROPA CHILL | 24-Hour Restaurant, Grill & Cocktail Lounge • Buea, Cameroon",
  description:
    "Where Buea Comes to Chill, Dine & Shine, 24/7. Signature Mirror-Mirror walls, chandeliers, golden fried plantains & crispy wings, coastal seafood stews, and late-night vibes on Aya Ave, Molyko opposite TFC Juice Bar.",
  keywords: [
    "Europa Chill Buea",
    "Restaurant in Buea",
    "Molyko restaurant",
    "24 hour restaurant Buea",
    "Cocktail lounge Buea Cameroon",
    "Aya Avenue food",
    "Fried plantains and chicken wings Buea",
    "Best nightlife in Buea",
    "UB Junction food delivery",
  ],
  authors: [{ name: "Europa Chill Hospitality Group" }],
  creator: "Europa Chill",
  metadataBase: new URL(`https://${SITE_CONFIG.brand.domain}`),
  openGraph: {
    type: "website",
    locale: "en_CM",
    url: `https://${SITE_CONFIG.brand.domain}`,
    title: "EUROPA CHILL — 24-Hour Restaurant, Grill & Cocktail Lounge in Buea",
    description:
      "From golden Fried Plantains & Crispy Chicken Wings to signature cocktails under the chandeliers—experience Molyko’s premier dining, grill, and late-night lounge on Aya Avenue.",
    siteName: "EUROPA CHILL",
    images: [
      {
        url: SITE_CONFIG.mediaAssets.heroBackground,
        width: 1200,
        height: 630,
        alt: "Europa Chill Chandelier Lounge in Buea",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EUROPA CHILL — Where Buea Comes to Chill, Dine & Shine 24/7",
    description: "24-Hour Restaurant, Grill & Cocktail Lounge on Aya Ave, Molyko, Buea.",
    images: [SITE_CONFIG.mediaAssets.heroBackground],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-obsidian-950 text-ivory antialiased selection:bg-gold-500 selection:text-obsidian-950">
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
