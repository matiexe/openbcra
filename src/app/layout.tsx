import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://open-bcra.mexxtz.dev";
const SITE_TITLE = "OPEN BCRA — Régimen de Transparencia y Tasas Bancarias";
const SITE_DESCRIPTION =
  "Portal de datos abiertos del BCRA: comparador de tasas de plazos fijos, consulta crediticia en Central de Deudores y régimen de transparencia financiera.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | OPEN BCRA",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: `${SITE_URL}/`,
    siteName: "OPEN BCRA",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/icon.png",
        width: 512,
        height: 512,
        alt: "OPEN BCRA — Portal de Datos Abiertos del Banco Central",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col lg:flex-row text-slate-900 bg-slate-50`}
      >
        <Sidebar />
        <main className="flex-1 overflow-auto pt-16 lg:pt-0">
          <div className="max-w-7xl mx-auto p-6 md:p-8 lg:p-12">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
