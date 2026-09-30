import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "../lib/providers";
import { Header } from "../components/header";
import { Footer } from "../components/footer";
import { CartDrawer } from "../components/cart-drawer";
import { CompareBar } from "../components/compare-bar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#090a0f",
};

export const metadata: Metadata = {
  title: "TechStore — Next-Gen High-Performance Technology",
  description:
    "Explore flagship smartphones, ultraportable laptops, hi-fi audio, and premium computing accessories with instant checkout and enterprise-grade security.",
  keywords: [
    "tech store",
    "smartphones",
    "laptops",
    "headphones",
    "gadgets",
    "flagship technology",
    "electronics",
  ],
  authors: [{ name: "TechStore Engineering" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://techstore.local",
    siteName: "TechStore",
    title: "TechStore — Next-Gen High-Performance Technology",
    description: "Curated flagship devices with precision engineering.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans min-h-screen bg-void-950 text-foreground antialiased selection:bg-primary/30 flex flex-col justify-between`}
      >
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
