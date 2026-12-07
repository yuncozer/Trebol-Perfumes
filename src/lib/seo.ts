import type { Metadata } from "next";

export const SITE_URL = "https://www.trebolperfumes.com";
export const SITE_NAME = "Trébol Perfumes";
export const DEFAULT_OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Trébol Perfumes" };

/** Vista previa al compartir (WhatsApp, Instagram, Facebook, X…). */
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
