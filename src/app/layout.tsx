import type { Metadata, Viewport } from "next";
import { Jost, Marcellus } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { getCartProducts } from "@/lib/catalog";
import { SITE_URL, shareMetadata } from "@/lib/seo";
import "./globals.css";

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

const description =
  "Tienda online de perfumería al detal en Venezuela. Fragancias selectas, experiencia sofisticada y atención personalizada.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Trébol Perfumes | Perfumería al detal",
  description,
  // Sin canonical aquí: cada página define el suyo (si no, todas heredarían “/”).
  ...(({ alternates: _a, ...rest }) => (void _a, rest))(
    shareMetadata({ title: "Trébol Perfumes | Perfumería al detal", description, path: "/" }),
  ),
};

export const viewport: Viewport = {
  themeColor: "#080808",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${marcellus.variable} ${jost.variable} h-full`}>
      <body className="min-h-full bg-background text-foreground antialiased">
        <CartProvider products={await getCartProducts()}>{children}</CartProvider>
      </body>
    </html>
  );
}
