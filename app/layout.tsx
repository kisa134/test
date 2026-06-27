import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BomberMeme · Esports Deathmatch",
  description: "Pure skill. Massive stakes. No luck. Enter the arena.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="relative">
        <div className="scanline-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
