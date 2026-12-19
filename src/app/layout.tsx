import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { Estructura } from "@/components/Globales";
import { TIENDA } from "@/config/tienda";
import { PRODUCTOS } from "@/lib/catalogo";
import "./globals.css";

const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-barlow", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const descripcion = `${PRODUCTOS.length} modelos de guayos, sintética, sala, básquet y tenis urbanos. Busca por número de modelo, elige tu talla y pide por WhatsApp con envío a toda Colombia.`;

export const metadata: Metadata = {
  metadataBase: new URL(TIENDA.dominio),
  title: { default: "FUTPRO.CO | Guayos, sintética, básquet y tenis urbanos", template: "%s | FUTPRO.CO" },
  description: descripcion,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "FUTPRO.CO",
    title: "FUTPRO.CO | Catálogo de calzado deportivo y urbano",
    description: descripcion,
    images: [{ url: "/og/061.jpg", width: 337, height: 600, alt: "FUTPRO catálogo" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0b0c", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${barlow.variable} ${inter.variable}`}>
      <body className="font-sans">
        <Estructura>{children}</Estructura>
      </body>
    </html>
  );
}
