import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const fuente = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const URL_SITIO = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const DESCRIPCION = "Hablas 3 segundos. Aparece la pantalla. El asistente por voz sin chat para llevar un negocio local (Centro Aura, ficticio): reseñas, agenda y gastos en un toque, con OpenUI.";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: "Voz a Interfaz · Habla y la respuesta es la pantalla",
  description: DESCRIPCION,
  applicationName: "Voz a Interfaz",
  authors: [{ name: "Marco Guilla (AnaGuiDev)", url: "https://github.com/AnaGuiDev" }],
  keywords: ["OpenUI", "Burn The Chat", "generative UI", "voz", "Gemini"],
  openGraph: {
    type: "website",
    locale: "es_ES",
    title: "Voz a Interfaz",
    description: DESCRIPCION,
    siteName: "Voz a Interfaz",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Voz a Interfaz" }],
  },
  twitter: { card: "summary_large_image", title: "Voz a Interfaz", description: DESCRIPCION, images: ["/og.png"] },
};

export const viewport: Viewport = { themeColor: "#FBFBFD", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={fuente.variable}>
      <body>{children}</body>
    </html>
  );
}
