import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

import { CartProvider } from "@/context/CartContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "PekyShop - A Vitrine Digital do Centro-Oeste",
  description: "Conectando Histórias, Mudando Destinos. A melhor Vitrine Digital do Centro-Oeste brasileiro.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PekyShop",
  },
};

export const viewport: Viewport = {
  themeColor: "#6DBBA0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      </head>
      <body className={`${inter.variable} ${outfit.variable} font-sans`}>
        <CartProvider>
          <FavoritesProvider>
            {children}
            <Toaster position="top-right" />
            <PWAInstallPrompt />
          </FavoritesProvider>
        </CartProvider>
      </body>
    </html>
  );
}
