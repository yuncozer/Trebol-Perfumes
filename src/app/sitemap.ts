import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { abs } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const latest = products.map((p) => p.updatedAt).filter(Boolean).sort().at(-1);
  return [
    { url: abs("/"), changeFrequency: "weekly", priority: 1, lastModified: latest },
    { url: abs("/catalogo"), changeFrequency: "daily", priority: 0.9, lastModified: latest },
    { url: abs("/contacto"), changeFrequency: "yearly", priority: 0.4 },
    ...products.map((p) => ({
      url: abs(`/catalogo/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: p.stock > 0 ? 0.8 : 0.5,
      images: p.image ? [abs(p.image)] : undefined,
    })),
  ];
}
