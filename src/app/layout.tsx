import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { JsonLd } from "@/components/seo/JsonLd";
import { Analytics } from "@/components/seo/Analytics";
import { MotionOrchestrator } from "@/components/layout/MotionOrchestrator";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";
import { localBusinessJsonLd, websiteJsonLd } from "@/lib/seo";
import { business } from "@/data/business";

// next/font downloads and self-hosts the fonts at build time (no runtime Google requests)
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: {
    default: "Surfboard Rental & Surf Lessons Weligama, Sri Lanka | Salty Waves",
    template: "%s | Salty Waves Weligama",
  },
  description:
    "Surfboard rentals (LKR 1,000/hr or LKR 5,000/day), surf lessons, shaded beach sun beds, and fresh cool king coconuts — sunrise to sunset on Weligama Bay.",
  applicationName: business.name,
  authors: [{ name: "Achi & Tharushi — Salty Waves Weligama", url: `${business.url}/about/` }],
  creator: business.name,
  publisher: business.name,
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/logo/favicon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/logo/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#090B0D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <JsonLd data={websiteJsonLd()} />
        <JsonLd data={localBusinessJsonLd()} />
        <SmoothScrollProvider>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <FloatingActions />
          <MotionOrchestrator />
        </SmoothScrollProvider>
        <Analytics />
      </body>
    </html>
  );
}
