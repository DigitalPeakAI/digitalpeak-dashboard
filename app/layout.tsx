import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigitalPeak AI Agentur · Lead Dashboard",
  description: "KI-gestütztes Lead Intelligence Dashboard – DigitalPeak AI Agentur, Köln",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
