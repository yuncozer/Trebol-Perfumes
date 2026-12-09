import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { FeaturedTurntable } from "@/components/FeaturedTurntable";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { storeJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const featured = (await getProducts()).filter((p) => p.featured);
  return (
    <div className="min-h-full bg-background">
      <JsonLd data={[storeJsonLd(), websiteJsonLd()]} />
      <Navbar />
      <main>
        <Hero />

        <section id="coleccion" className="mx-auto w-full max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <Reveal>
          <div className="flex flex-col gap-6 border-b border-line pb-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.4em] text-gold">Selección destacada</p>
              <h2 className="mt-4 font-display text-4xl leading-tight text-foreground sm:text-5xl">
                Fragancias que definen presencia
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="text-[11px] uppercase tracking-[0.3em] text-moss transition-colors hover:text-gold"
            >
              Ver todo el catálogo →
            </Link>
          </div>
          </Reveal>
          {featured.length > 1 ? (
            <Reveal delay={120}>
              <div className="mt-10 sm:mt-14">
                <FeaturedTurntable products={featured} />
              </div>
            </Reveal>
          ) : (
            <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        <section id="experiencia" className="border-y border-gold/15 bg-[#0a120c]">
          <div className="mx-auto grid w-full max-w-7xl gap-14 px-6 py-24 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-32">
            <Reveal>
            <div>
              <p className="text-[11px] uppercase tracking-[0.4em] text-gold">La experiencia</p>
              <h2 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">
                Sofisticación en cada detalle
              </h2>
              <p className="mt-8 max-w-md text-base leading-8 text-moss">
                Trébol Perfumes nace con la intención de ofrecer más que una fragancia: una
                experiencia de compra cuidada, cercana y refinada, desde la elección hasta la entrega.
              </p>
              <div className="mt-10 space-y-3 border-l border-gold/30 pl-5 text-sm text-moss">
                <p><span className="text-gold">Ubicación:</span> San Cristóbal, Táchira</p>
                <p><span className="text-gold">Delivery gratis:</span> en el casco de la ciudad</p>
                <p><span className="text-gold">Cobertura:</span> envíos nacionales</p>
              </div>
            </div>
            </Reveal>
            <Reveal delay={150}>
            <div className="grid gap-px bg-gold/15 sm:grid-cols-3">
              {[
                {
                  title: "Curaduría",
                  text: "Seleccionamos fragancias por su carácter, calidad y permanencia.",
                },
                {
                  title: "Asesoría",
                  text: "Te acompañamos a encontrar el aroma que mejor expresa tu estilo.",
                },
                {
                  title: "Entrega",
                  text: "Delivery gratis en el casco de San Cristóbal y envíos a nivel nacional.",
                },
              ].map((item, index) => (
                <div key={item.title} className="bg-background p-8">
                  <p className="font-display text-3xl text-gold">0{index + 1}</p>
                  <h3 className="mt-6 text-[12px] uppercase tracking-[0.3em] text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-moss">{item.text}</p>
                </div>
              ))}
            </div>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="relative overflow-hidden border border-gold/25 bg-[linear-gradient(135deg,#0d5215_0%,#081a0b_55%,#050505_100%)] px-8 py-16 sm:px-14 sm:py-20">
            <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full border border-gold/20" />
            <div className="absolute -bottom-16 right-24 h-40 w-40 rounded-full border border-gold/10" />
            <div className="absolute inset-y-0 right-0 w-px bg-gold/15" />
            <p className="text-[11px] uppercase tracking-[0.4em] text-gold">Haz tu pedido</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-tight text-foreground sm:text-5xl">
              Tu próxima fragancia, a un paso de distancia.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-moss">
              Desde San Cristóbal, Táchira: delivery gratis en el casco de la ciudad y envíos
              nacionales. Arma tu pedido en el carrito y concrétalo por WhatsApp.
            </p>
            <Link
              href="/catalogo"
              className="mt-10 inline-flex items-center justify-center border border-gold/60 px-8 py-4 text-[11px] uppercase tracking-[0.32em] text-gold transition-colors duration-300 hover:bg-gold hover:text-background"
            >
              Explorar catálogo
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
