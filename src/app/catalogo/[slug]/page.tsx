import { FadeImage } from "@/components/FadeImage";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogCard } from "@/components/CatalogCard";
import { CatalogBackLink } from "@/components/CatalogBackLink";
import { ShareButton } from "@/components/ShareButton";
import { AddToCartButton } from "@/components/AddToCartButton";
import { UsageBadge, UsageMeter } from "@/components/UsageBadge";
import { ProductPlaceholder, SoldOutBadge } from "@/components/ProductPlaceholder";
import { isSoldOut } from "@/data/products";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { JsonLd } from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, breadcrumbJsonLd, productJsonLd, productSeo, shareMetadata } from "@/lib/seo";
import { CONTACT } from "@/data/contact";

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return {};
  const { title, description, shareDescription } = productSeo(product);
  return {
    title,
    description,
    ...shareMetadata({
      title: `${product.brand} ${product.name} | Trébol Perfumes`,
      description: shareDescription,
      path: `/catalogo/${product.slug}`,
      image: product.image
        ? { url: product.image, width: 900, height: 900, alt: `${product.brand} ${product.name}` }
        : DEFAULT_OG_IMAGE,
    }),
  };
}

function NoteRow({ label, notes }: { label: string; notes?: string[] }) {
  if (!notes?.length) return null;
  return (
    <div className="grid gap-3 border-t border-line py-5 sm:grid-cols-[130px_1fr] sm:gap-6">
      <p className="text-[10px] uppercase tracking-[0.35em] text-gold">{label}</p>
      <ul className="flex flex-wrap gap-2">
        {notes.map((n) => (
          <li key={n} className="border border-line px-3 py-1.5 text-sm text-foreground/90">
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const products = await getProducts();

  const { top, heart, base, key } = product.notes;
  const soldOut = isSoldOut(product);
  const notifyUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Hola Trébol Perfumes, me interesa el ${product.brand} ${product.name}. ¿Me avisan cuando vuelva a estar disponible?`,
  )}`;
  const related = [
    ...products.filter((p) => p.id !== product.id && p.brand === product.brand),
    ...products.filter((p) => p.id !== product.id && p.brand !== product.brand && p.gender === product.gender),
  ]
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)))
    .slice(0, 4);

  return (
    <div className="min-h-full bg-background">
      <JsonLd
        data={[
          // Google exige precio en la ficha de producto; sin precio solo va la ruta.
          ...(product.price != null ? [productJsonLd(product)] : []),
          breadcrumbJsonLd([
            { name: "Inicio", path: "/" },
            { name: "Catálogo", path: "/catalogo" },
            { name: `${product.brand} ${product.name}`, path: `/catalogo/${product.slug}` },
          ]),
        ]}
      />
      <Navbar />
      <main className="pt-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-10">
          <nav aria-label="Ruta" className="flex items-center justify-between py-6 text-[10px] uppercase tracking-[0.3em] text-moss">
            <CatalogBackLink className="transition-colors hover:text-gold">← Catálogo</CatalogBackLink>
            <ShareButton title={`${product.brand} ${product.name} | Trébol Perfumes`} />
          </nav>

          <div className="grid gap-10 pb-16 lg:grid-cols-2 lg:gap-16 lg:pb-24">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="relative aspect-square overflow-hidden bg-[#f3efe7] sm:aspect-[4/4.4]">
                {product.image ? (
                  <FadeImage
                    src={product.image}
                    alt={`${product.name} de ${product.brand}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={`object-contain p-8 mix-blend-multiply sm:p-12 ${soldOut ? "opacity-60" : ""}`}
                  />
                ) : (
                  <ProductPlaceholder brand={product.brand} name={product.name} size="large" />
                )}
                {soldOut ? (
                  <span className="absolute left-4 top-4">
                    <SoldOutBadge large />
                  </span>
                ) : (
                  product.usage && (
                    <span className="absolute left-4 top-4">
                      <UsageBadge usage={product.usage} />
                    </span>
                  )
                )}
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.4em] text-gold">{product.brand}</p>
              <h1 className="mt-4 font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
                {product.name}
              </h1>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                {soldOut ? (
                  <p className="font-display text-3xl italic text-foreground/50">Agotado</p>
                ) : (
                  product.price != null && <p className="font-display text-3xl text-gold">${product.price}</p>
                )}
                <span className="h-4 w-px bg-line" />
                <p className="text-[11px] uppercase tracking-[0.3em] text-moss">{product.gender}</p>
                {!soldOut && (
                  <>
                    <span className="h-4 w-px bg-line" />
                    <p className="text-[11px] uppercase tracking-[0.3em] text-gold">
                      {product.stock === 1 ? "Última unidad" : `Quedan ${product.stock} unidades`}
                    </p>
                  </>
                )}
              </div>

              {soldOut && (
                <div className="mt-8 border border-line bg-white/[0.02] px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden />
                    <p className="text-[10px] uppercase tracking-[0.35em] text-gold">Sin existencias por ahora</p>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-foreground/70">
                    Esta fragancia está agotada en este momento. Escríbenos y te avisamos en cuanto vuelva a
                    estar disponible.
                  </p>
                </div>
              )}

              {product.usage && <UsageMeter usage={product.usage} />}

              <p className="mt-8 text-base leading-8 text-foreground/80">{product.description}</p>

              <div className={`mt-8 flex flex-col gap-3 sm:flex-row ${soldOut ? "sm:flex-wrap" : ""}`}>
                {soldOut ? (
                  <>
                    <button
                      type="button"
                      disabled
                      aria-disabled
                      className="flex cursor-not-allowed sm:basis-full items-center justify-center whitespace-nowrap border border-line bg-white/[0.03] px-8 py-4 text-[11px] uppercase tracking-[0.3em] text-foreground/40"
                    >
                      Agotado
                    </button>
                    <a
                      href={notifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-1 items-center justify-center whitespace-nowrap bg-gold px-8 py-4 text-[11px] font-medium uppercase tracking-[0.3em] text-black transition-colors hover:bg-[#d4b882]"
                    >
                      Avísame cuando vuelva
                    </a>
                  </>
                ) : (
                  <AddToCartButton id={product.id} stock={product.stock} />
                )}
                <CatalogBackLink
                  className="flex items-center justify-center whitespace-nowrap border border-line px-8 py-4 text-[11px] uppercase tracking-[0.3em] text-foreground transition-colors hover:border-gold hover:text-gold"
                >
                  Seguir viendo
                </CatalogBackLink>
              </div>

              <section className="mt-12" aria-labelledby="piramide">
                <h2 id="piramide" className="mb-5 font-display text-2xl text-foreground">
                  Notas olfativas
                </h2>
                <NoteRow label="Salida" notes={top} />
                <NoteRow label="Corazón" notes={heart} />
                <NoteRow label="Fondo" notes={base} />
                <NoteRow label="Destacadas" notes={key} />
                <div className="border-t border-line" />
              </section>

              <section className="mt-12" aria-labelledby="acordes">
                <h2 id="acordes" className="font-display text-2xl text-foreground">
                  Acordes principales
                </h2>
                <p className="mt-2 text-xs text-moss">Perfil aproximado según sus notas.</p>
                <ul className="mt-6 space-y-1.5">
                  {product.accords.map((a) => (
                    <li
                      key={a.name}
                      className="flex h-9 items-center justify-center text-[13px] font-medium text-black/80"
                      style={{ width: `${a.strength}%`, backgroundColor: a.color }}
                    >
                      {a.name}
                    </li>
                  ))}
                </ul>
              </section>

              <p className="mt-10 border border-line px-6 py-5 text-sm text-moss">
                Entrega gratis en el casco de San Cristóbal y envíos nacionales.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-6 lg:px-10 lg:py-20">
              <p className="text-[11px] uppercase tracking-[0.4em] text-gold">Te puede interesar</p>
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
                {related.map((p, i) => (
                  <CatalogCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
