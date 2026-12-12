import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const fuente = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const DESCRIPCION = "Say a sentence and tap. Saytap listens for 3 seconds and draws the exact screen to act on with one tap: reviews, schedule and spending for a local business, no chat. Built with OpenUI. · Di una frase y toca: sin chat. EN | ES.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saytap.tech"),
  title: "Saytap · Say it, then tap",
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
    title: "Saytap · Say it, then tap",
    description: DESCRIPCION,
    siteName: "Saytap",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Saytap: You speak for 3 seconds. The screen appears." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saytap · Say it, then tap",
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
