import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FRC Rewind — Your season, amplified.",
  description: "Turn any FRC team's season into a story worth sharing.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
