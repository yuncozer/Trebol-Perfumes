import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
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
        <section className="border-b border-gold/15 bg-[radial-gradient(ellipse_at_top,rgba(13,82,21,0.28),rgba(8,8,8,0)_68%)]">
          <div className="mx-auto w-full max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
            <p className="text-[11px] uppercase tracking-[0.45em] text-gold">Catálogo</p>
            <h1 className="mt-6 max-w-3xl font-display text-5xl leading-[0.95] text-foreground sm:text-6xl lg:text-7xl">
              Fragancias con identidad propia.
            </h1>
            <p className="mt-8 max-w-xl text-base leading-8 text-moss">
              Una selección cuidada de perfumes al detal. Desde San Cristóbal, Táchira, con
              delivery gratis en el casco de la ciudad y envíos nacionales.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <div className="mb-12 flex items-center justify-between border-b border-line pb-6">
            <p className="text-[11px] uppercase tracking-[0.3em] text-moss">
              {products.length} fragancias
            </p>
            <p className="text-[11px] uppercase tracking-[0.3em] text-moss">
              Pasarela de pago — próximamente
            </p>
          </div>
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
