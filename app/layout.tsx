import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://thecrown9077.com"),
  title: {
    default: "FRC Rewind — Turn Your Robotics Season Into a Story",
    template: "%s | FRC Rewind",
  },
  description: "Create a free, shareable season recap for any FIRST Robotics Competition team using match, event, alliance, and award data from The Blue Alliance.",
  applicationName: "FRC Rewind",
  authors: [{ name: "The Crown #9077", url: "https://www.instagram.com/9077thecrown/" }],
  creator: "The Crown #9077",
  publisher: "The Crown #9077",
  category: "Robotics",
  keywords: [
    "FRC Wrapped",
    "FRC Rewind",
    "FIRST Robotics Competition",
    "FRC team statistics",
    "The Blue Alliance",
    "robotics season recap",
    "FRC 9077",
    "The Crown robotics",
  ],
  alternates: { canonical: "/rewind" },
  openGraph: {
    type: "website",
    url: "/rewind",
    siteName: "FRC Rewind",
    title: "FRC Rewind — Your Season. Your Story.",
    description: "Turn any FRC team's matches, milestones, alliances, and awards into a story made to share.",
    images: [{ url: "/rewind/opengraph-image", width: 1200, height: 630, alt: "FRC Rewind season recap creator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FRC Rewind — Your Season. Your Story.",
    description: "Create a free, shareable FRC season recap powered by The Blue Alliance.",
    images: ["/rewind/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FRC Rewind",
    url: "https://thecrown9077.com/rewind",
    description: "A free shareable season recap generator for FIRST Robotics Competition teams.",
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@type": "Organization", name: "The Crown #9077", url: "https://www.instagram.com/9077thecrown/" },
  };

  return (
    <html lang="en">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </body>
    </html>
  );
}
