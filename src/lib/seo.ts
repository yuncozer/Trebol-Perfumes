import type { Metadata } from "next";
import type { Gender, Product } from "@/data/products";
import { CONTACT } from "@/data/contact";
import { isSoldOut } from "@/data/products";

export const SITE_URL = "https://www.trebolperfumes.com";
export const SITE_NAME = "Trébol Perfumes";
export const DEFAULT_OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Trébol Perfumes" };

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

/** Vista previa al compartir (WhatsApp, Instagram, Facebook, X…) y URL canónica. */
export function shareMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
}): Pick<Metadata, "openGraph" | "twitter" | "alternates"> {
  return {
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "es_VE",
      title,
      description,
      url: path,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** "para hombre" / "para mujer" / "unisex", para títulos y descripciones. */
export const genderPhrase = (g: Gender) =>
  g === "Caballero" ? "para hombre" : g === "Dama" ? "para mujer" : "unisex";

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Título y descripción optimizados para buscadores de la ficha de un perfume. */
export function productSeo(p: Product) {
  const title = `${p.brand} ${p.name} · Perfume ${genderPhrase(p.gender)}`;
  const notes = [...(p.notes.top ?? []), ...(p.notes.heart ?? []), ...(p.notes.base ?? []), ...(p.notes.key ?? [])].slice(0, 4);
  const offer = isSoldOut(p) ? "Agotado por ahora." : p.price != null ? `Precio: $${p.price}.` : "";
  const description = clip(
    [
      `Compra ${p.brand} ${p.name}, perfume ${genderPhrase(p.gender)} en Venezuela.`,
      offer,
      notes.length ? `Notas: ${notes.join(", ")}.` : "",
      "Envío nacional y pago contra entrega.",
    ]
      .filter(Boolean)
      .join(" "),
    160,
  );
  // Para la vista previa al compartir: precio + inicio de la descripción del perfume.
  const lead = isSoldOut(p) ? "Agotado" : p.price != null ? `$${p.price}` : "";
  const shareDescription = [lead, clip(p.description, 150)].filter(Boolean).join(" · ");
  return { title, description, shareDescription };
}

/* ------------------------------------------------------------------ */
/* Datos estructurados (schema.org) para Google                        */
/* ------------------------------------------------------------------ */

export const storeJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${SITE_URL}/#store`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: abs("/icon.png"),
  image: abs("/og.jpg"),
  description:
    "Perfumería al detal en San Cristóbal, Táchira. Perfumes árabes de Lattafa, Armaf, Rasasi, Afnan y más, con envíos a todo el país y pago contra entrega.",
  telephone: `+${CONTACT.whatsappNumber}`,
  email: CONTACT.email,
  priceRange: "$$",
  currenciesAccepted: "USD",
  paymentAccepted: "Pago contra entrega",
  address: {
    "@type": "PostalAddress",
    addressLocality: "San Cristóbal",
    addressRegion: "Táchira",
    addressCountry: "VE",
  },
  areaServed: { "@type": "Country", name: "Venezuela" },
});

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "es",
  publisher: { "@id": `${SITE_URL}/#store` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/catalogo?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

export function productJsonLd(p: Product) {
  const url = abs(`/catalogo/${p.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: `${p.brand} ${p.name}`,
    description: p.description,
    sku: p.slug,
    url,
    image: p.image ? [abs(p.image)] : [abs("/og.jpg")],
    brand: { "@type": "Brand", name: p.brand },
    category: `Perfumes ${genderPhrase(p.gender)}`,
    audience: {
      "@type": "PeopleAudience",
      suggestedGender: p.gender === "Caballero" ? "male" : p.gender === "Dama" ? "female" : "unisex",
    },
    ...(p.price != null
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: p.price.toFixed(2),
            priceCurrency: "USD",
            availability: isSoldOut(p) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@id": `${SITE_URL}/#store` },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "VE" },
            },
          },
        }
      : {}),
  };
}

export const itemListJsonLd = (products: Product[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Catálogo de perfumes Trébol",
  numberOfItems: products.length,
  itemListElement: products.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: abs(`/catalogo/${p.slug}`),
    name: `${p.brand} ${p.name}`,
  })),
});
