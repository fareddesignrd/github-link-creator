import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitHub Link Creator",
  description: "Genera enlaces directos Raw y CDN para archivos alojados en GitHub.",
  applicationName: "GitHub Link Creator",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "GitHub Link Creator",
    title: "GitHub Link Creator",
    description: "Genera enlaces directos Raw y CDN para archivos alojados en GitHub.",
  },
  twitter: {
    card: "summary",
    title: "GitHub Link Creator",
    description: "Genera enlaces directos Raw y CDN para archivos alojados en GitHub.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#00a7b2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
