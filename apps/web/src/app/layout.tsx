import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "../lib/providers";
import { Header } from "../components/header";
import { Footer } from "../components/footer";
import { CartDrawer } from "../components/cart-drawer";
import { CompareBar } from "../components/compare-bar";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f6f5f1",
};

export const metadata: Metadata = {
  title: "TECHSTORE — Curated Hardware & Personal Electronics",
  description:
    "Carefully selected smartphones, laptops, reference headphones, and desk essentials with transparent specifications and a 2-year hardware warranty.",
  keywords: [
    "tech store",
    "smartphones",
    "laptops",
    "headphones",
    "keyboards",
    "personal electronics",
  ],
  authors: [{ name: "TechStore" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://techstore.local",
    siteName: "TECHSTORE",
    title: "TECHSTORE — Curated Hardware & Personal Electronics",
    description:
      "Carefully selected smartphones, laptops, reference headphones, and desk essentials.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans min-h-screen bg-studio-canvas text-studio-ink antialiased flex flex-col justify-between">
        <Providers>
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
          <CartDrawer />
          <CompareBar />
        </Providers>
      </body>
    </html>
  );
}
