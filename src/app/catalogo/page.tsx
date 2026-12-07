import Image from "next/image";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Suspense } from "react";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { CatalogExplorerFromUrl } from "@/components/CatalogExplorerFromUrl";
import { getProducts } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, itemListJsonLd, shareMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Catálogo de perfumes árabes para hombre, mujer y unisex",
  description:
    "Perfumes de Lattafa, Armaf, Rasasi, Afnan, French Avenue y más. Filtra por precio, casa y ocasión. Envíos a toda Venezuela y pago contra entrega.",
  ...shareMetadata({
    title: "Catálogo | Trébol Perfumes",
    description: "Fragancias selectas. Envíos a nivel nacional, domicilio gratis en San Cristóbal y pago contra entrega.",
    path: "/catalogo",
  }),
};

export default async function CatalogoPage() {
  const products = await getProducts();
  return (
    <div className="min-h-full bg-background">
      <JsonLd
        data={[
          itemListJsonLd(products),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Catálogo", path: "/catalogo" },
          ]),
        ]}
      />
      <Navbar />
      <main className="pt-20">
        <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(13,82,21,0.28),rgba(8,8,8,0)_68%)]">
          <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-14 text-center lg:px-10 lg:pb-14 lg:pt-20">
            <Image src="/logo-mark.png" alt="" width={221} height={260} className="mx-auto mb-6 h-14 w-auto" />
            <p className="text-[11px] uppercase tracking-[0.5em] text-gold">Colección</p>
            <h1 className="mx-auto mt-6 max-w-3xl font-display text-5xl leading-[1] text-foreground sm:text-6xl lg:text-7xl">
              El arte de elegir tu firma.
            </h1>
            <span className="mx-auto mt-8 block h-px w-16 bg-gold/60" />
            <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-moss">
              Envíos a nivel nacional, domicilio gratis en San Cristóbal y pago contra entrega.
            </p>
          </div>
        </section>

        {/* La selección se lee de la URL en el navegador; el HTML inicial muestra toda la colección. */}
        <Suspense fallback={<CatalogExplorer products={products} />}>
          <CatalogExplorerFromUrl products={products} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
