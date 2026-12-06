import Image from "next/image";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Catálogo | Trébol Perfumes",
  description: "Explora nuestra curaduría de fragancias selectas.",
};

export default function CatalogoPage() {
  return (
    <div className="min-h-full bg-background">
      <Navbar />
      <main className="pt-20">
        <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(13,82,21,0.28),rgba(8,8,8,0)_68%)]">
          <div className="mx-auto w-full max-w-7xl px-6 pb-10 pt-14 text-center lg:px-10 lg:pb-14 lg:pt-20">
            <Image src="/logo-mark.png" alt="" width={221} height={260} className="mx-auto mb-6 h-14 w-auto" />
            <p className="text-[11px] uppercase tracking-[0.5em] text-gold">Colección {products.length} fragancias</p>
            <h1 className="mx-auto mt-6 max-w-3xl font-display text-5xl leading-[1] text-foreground sm:text-6xl lg:text-7xl">
              El arte de elegir tu firma.
            </h1>
            <span className="mx-auto mt-8 block h-px w-16 bg-gold/60" />
            <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-moss">
              Perfumes árabes y de nicho seleccionados uno a uno. Desde San Cristóbal, Táchira, con
              delivery gratis en el casco de la ciudad y envíos nacionales.
            </p>
          </div>
        </section>

        <CatalogExplorer products={products} />
      </main>
      <Footer />
    </div>
  );
}
