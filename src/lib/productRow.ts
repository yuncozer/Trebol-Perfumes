import type { Accord, Gender, Notes, Product, Usage } from "@/data/products";

/** Fila de la tabla `products` en Supabase. */
export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number | null;
  stock: number;
  gender: Gender;
  also_in: Gender[] | null;
  usage: Usage | null;
  description: string;
  notes: Notes | null;
  accords: Accord[] | null;
  image: string | null;
  featured: boolean;
  sort_order: number;
  updated_at?: string;
};

export function fromRow(r: ProductRow): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    brand: r.brand,
    price: r.price == null ? undefined : Number(r.price),
    stock: r.stock,
    gender: r.gender,
    alsoIn: r.also_in?.length ? r.also_in : undefined,
    usage: r.usage ?? undefined,
    description: r.description,
    notes: r.notes ?? {},
    accords: r.accords ?? [],
    image: r.image ?? undefined,
    featured: r.featured || undefined,
    updatedAt: r.updated_at,
  };
}
