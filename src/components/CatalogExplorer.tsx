"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Gender, Product, Usage } from "@/data/products";

const PRICE_RANGES = [
  { label: "Todos", min: 0, max: Infinity },
  { label: "Hasta $50", min: 0, max: 50 },
  { label: "$51 – $65", min: 51, max: 65 },
  { label: "$66 – $80", min: 66, max: 80 },
  { label: "Más de $80", min: 81, max: Infinity },
];

const GENDERS: Gender[] = ["Dama", "Caballero", "Unisex"];
const USAGES: Usage[] = ["Día", "Noche"];

const SORTS = [
  { value: "default", label: "Destacados" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "name", label: "Nombre (A–Z)" },
];

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`border px-4 py-2 text-[11px] uppercase tracking-[0.22em] transition-colors ${
        active
          ? "border-gold bg-gold text-background"
          : "border-line text-moss hover:border-gold/60 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[10px] uppercase tracking-[0.35em] text-gold">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function CatalogExplorer({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [priceIdx, setPriceIdx] = useState(0);
  const [sort, setSort] = useState("default");

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand))].sort((a, b) => a.localeCompare(b)),
    [products],
  );

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    const { min, max } = PRICE_RANGES[priceIdx];
    const list = products.filter(
      (p) =>
        (!q || normalize(`${p.brand} ${p.name}`).includes(q)) &&
        (!gender || p.gender === gender) &&
        (!usage || p.usage === usage) &&
        (!brand || p.brand === brand) &&
        p.price >= min &&
        p.price <= max,
    );
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, query, gender, usage, brand, priceIdx, sort]);

  const hasFilters = query || gender || usage || brand || priceIdx !== 0;
  const clear = () => {
    setQuery("");
    setGender(null);
    setUsage(null);
    setBrand(null);
    setPriceIdx(0);
  };

  return (
    <>
      <div className="mb-10 space-y-8 border-b border-line pb-8">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre o casa…"
          aria-label="Buscar perfume"
          className="w-full border border-line bg-transparent px-5 py-4 text-base text-foreground placeholder:text-moss/70 focus:border-gold focus:outline-none"
        />
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <FilterGroup label="Género">
            {GENDERS.map((g) => (
              <Chip key={g} active={gender === g} onClick={() => setGender(gender === g ? null : g)}>
                {g}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Uso">
            {USAGES.map((u) => (
              <Chip key={u} active={usage === u} onClick={() => setUsage(usage === u ? null : u)}>
                {u}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Precio">
            {PRICE_RANGES.map((r, i) => (
              <Chip key={r.label} active={priceIdx === i} onClick={() => setPriceIdx(i)}>
                {r.label}
              </Chip>
            ))}
          </FilterGroup>
        </div>
        <FilterGroup label="Casa">
          {brands.map((b) => (
            <Chip key={b} active={brand === b} onClick={() => setBrand(brand === b ? null : b)}>
              {b}
            </Chip>
          ))}
        </FilterGroup>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[11px] uppercase tracking-[0.3em] text-moss" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "fragancia" : "fragancias"}
            {hasFilters && (
              <button
                type="button"
                onClick={clear}
                className="ml-5 text-gold underline-offset-4 hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </p>
          <label className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-moss">
            Ordenar
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-line bg-background px-3 py-2 text-[11px] tracking-[0.15em] text-foreground focus:border-gold focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {filtered.length ? (
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="py-24 text-center text-moss">
          No encontramos fragancias con esos criterios.{" "}
          <button type="button" onClick={clear} className="text-gold underline underline-offset-4">
            Limpiar filtros
          </button>
        </p>
      )}
    </>
  );
}
