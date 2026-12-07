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

const title = "Trébol Perfumes | Perfumes árabes en San Cristóbal, Venezuela";
const description =
  "Perfumería al detal en San Cristóbal, Táchira: perfumes árabes de Lattafa, Armaf, Rasasi, Afnan y más. Envíos a toda Venezuela y pago contra entrega.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Trébol Perfumes" },
  description,
  applicationName: "Trébol Perfumes",
  formatDetection: { telephone: false, email: false, address: false },
  // Sin canonical aquí: cada página define el suyo (si no, todas heredarían “/”).
  ...(({ alternates: _a, ...rest }) => (void _a, rest))(
    shareMetadata({ title, description, path: "/" }),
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
