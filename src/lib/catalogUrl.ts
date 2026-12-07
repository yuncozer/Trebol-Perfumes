import type { Gender, Usage } from "@/data/products";

/** Filtros del catálogo que viajan en la URL (para poder compartir una selección). */
export type CatalogState = {
  query: string;
  gender: Gender | null;
  usage: Usage | null;
  brands: string[];
  price: [number, number];
  sort: string;
};

export const SORT_VALUES = ["default", "price-asc", "price-desc", "name"] as const;

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const GENDERS: Record<string, Gender> = { caballero: "Caballero", dama: "Dama", unisex: "Unisex" };
const USAGES: Record<string, Usage> = { dia: "Día", noche: "Noche" };
const SORTS: Record<string, string> = { "precio-asc": "price-asc", "precio-desc": "price-desc", nombre: "name" };
const SORTS_OUT = Object.fromEntries(Object.entries(SORTS).map(([k, v]) => [v, k]));

/** Lee los filtros desde la URL (valores desconocidos se ignoran). */
export function parseCatalogParams(
  sp: { get(name: string): string | null },
  brands: string[],
  bounds: [number, number],
): CatalogState {
  const brandBySlug = new Map(brands.map((b) => [slug(b), b]));
  const wanted = (sp.get("casa") ?? "").split(",").map((s) => brandBySlug.get(s.trim())).filter((b): b is string => !!b);

  let price: [number, number] = bounds;
  const m = /^(\d+)-(\d+)$/.exec(sp.get("precio") ?? "");
  if (m) {
    const lo = Math.max(bounds[0], Math.min(Number(m[1]), bounds[1]));
    const hi = Math.min(bounds[1], Math.max(Number(m[2]), lo));
    price = [lo, hi];
  }

  return {
    query: sp.get("q") ?? "",
    gender: GENDERS[sp.get("genero") ?? ""] ?? null,
    usage: USAGES[sp.get("momento") ?? ""] ?? null,
    brands: [...new Set(wanted)],
    price,
    sort: SORTS[sp.get("orden") ?? ""] ?? "default",
  };
}

/** Convierte los filtros en el query string (solo lo que difiere del estado por defecto). */
export function catalogQueryString(s: CatalogState, bounds: [number, number]): string {
  const p = new URLSearchParams();
  if (s.gender) p.set("genero", slug(s.gender));
  if (s.usage) p.set("momento", slug(s.usage));
  if (s.brands.length) p.set("casa", s.brands.map(slug).sort().join(","));
  if (s.price[0] !== bounds[0] || s.price[1] !== bounds[1]) p.set("precio", `${s.price[0]}-${s.price[1]}`);
  if (s.query.trim()) p.set("q", s.query.trim());
  if (s.sort !== "default" && SORTS_OUT[s.sort]) p.set("orden", SORTS_OUT[s.sort]);
  return p.toString().replace(/%2C/g, ",");
}

/** Última selección vista del catálogo, para volver a ella desde la ficha de un perfume. */
export const LAST_CATALOG_KEY = "trebol-last-catalog";
