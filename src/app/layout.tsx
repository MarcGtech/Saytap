import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const fuente = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const DESCRIPCION = "Di una frase y toca. Saytap habla 3 segundos y dibuja la pantalla exacta para actuar con un toque: reseñas, agenda y gastos de un negocio local, sin chat. Hecho con OpenUI.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saytap.tech"),
  title: "Saytap · Di una frase y toca",
  description: DESCRIPCION,
  applicationName: "Saytap",
  authors: [{ name: "Marco Guilla (AnaGuiDev)", url: "https://github.com/MarcGtech" }],
  keywords: ["Saytap", "OpenUI", "Burn The Chat", "generative UI", "voz", "SubQ Savant", "Gemini"],
  alternates: { canonical: "https://saytap.tech" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "https://saytap.tech",
    title: "Saytap · Di una frase y toca",
    description: DESCRIPCION,
    siteName: "Saytap",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Saytap: Hablas 3 segundos. Aparece la pantalla." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saytap · Di una frase y toca",
    description: DESCRIPCION,
    images: [{ url: "/og.png", alt: "Saytap: Hablas 3 segundos. Aparece la pantalla." }],
  },
};

export const viewport: Viewport = { themeColor: "#FBFBFD", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={fuente.variable}>
      <body>{children}</body>
    </html>
  );
}
