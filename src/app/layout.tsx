import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const fuente = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const DESCRIPCION = "Speak for 3 seconds and Saytap draws the exact screen to act on with one tap: reviews, schedule and AI spend for a local business. No chat bubbles. Built with OpenUI.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saytap.tech"),
  title: "Saytap · Speak 3 seconds. Get the screen.",
  description: DESCRIPCION,
  applicationName: "Saytap",
  authors: [{ name: "MarcGtech", url: "https://github.com/MarcGtech" }],
  keywords: ["Saytap", "OpenUI", "Burn The Chat", "generative UI", "voice", "voz", "SubQ Savant", "Gemini"],
  alternates: { canonical: "https://saytap.tech" },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["es_ES"],
    url: "https://saytap.tech",
    title: "Saytap · Speak 3 seconds. Get the screen.",
    description: DESCRIPCION,
    siteName: "Saytap",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Saytap: You speak for 3 seconds. The screen appears." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saytap · Speak 3 seconds. Get the screen.",
    description: DESCRIPCION,
    images: [{ url: "/og.png", alt: "Saytap: You speak for 3 seconds. The screen appears." }],
  },
};

export const viewport: Viewport = { themeColor: "#FBFBFD", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fuente.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
