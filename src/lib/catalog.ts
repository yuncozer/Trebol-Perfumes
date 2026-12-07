import { cacheLife, cacheTag } from "next/cache";
import { products as fallbackProducts, type Product } from "@/data/products";
import { fromRow, type ProductRow } from "@/lib/productRow";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/** Etiqueta de caché del catálogo: el panel /admin la invalida al guardar. */
export const CATALOG_TAG = "catalog";

/** Catálogo completo desde Supabase (cacheado; se refresca al guardar en /admin). */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/products?select=*&order=sort_order.asc,name.asc`,
      { headers: { apikey: SUPABASE_KEY } },
    );
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    return ((await res.json()) as ProductRow[]).map(fromRow);
  } catch (err) {
    // Si la base de datos no responde, la tienda sigue funcionando con la copia local.
    console.error("No se pudo leer el catálogo de Supabase", err);
    return fallbackProducts;
  }
}

export async function getProductBySlug(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}

/** Datos mínimos que necesita el carrito en el navegador. */
export type CartProduct = Pick<Product, "id" | "slug" | "name" | "brand" | "price" | "stock" | "image">;

export async function getCartProducts(): Promise<CartProduct[]> {
  return (await getProducts()).map(({ id, slug, name, brand, price, stock, image }) => ({
    id, slug, name, brand, price, stock, image,
  }));
}
