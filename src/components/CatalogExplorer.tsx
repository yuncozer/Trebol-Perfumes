"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { ReadonlyURLSearchParams } from "next/navigation";
import { ShareButton } from "@/components/ShareButton";
import { LAST_CATALOG_KEY, catalogQueryString, parseCatalogParams } from "@/lib/catalogUrl";
import { useExit } from "@/lib/useExit";
import { CatalogCard } from "@/components/CatalogCard";
import { UsageIcon, USAGE_STYLE } from "@/components/UsageBadge";
import type { Gender, Product, Usage } from "@/data/products";

const GENDER_TABS: { value: Gender | null; label: string }[] = [
  { value: null, label: "Todos" },
  { value: "Caballero", label: "Caballero" },
  { value: "Dama", label: "Dama" },
  { value: "Unisex", label: "Unisex" },
];

const USAGES: Usage[] = ["Día", "Noche"];

const SORTS = [
  { value: "default", label: "Recomendados" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "name", label: "Nombre A–Z" },
];

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Filters = {
  query: string;
  gender: Gender | null;
  usage: Usage | null;
  brands: string[];
  price: [number, number];
};

function Icon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const ICON_SEARCH = "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3";
const ICON_SLIDERS = "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M14 4v4M8 10v4M18 16v4";
const ICON_X = "M6 6l12 12M18 6 6 18";

function FilterPanel({
  filters,
  setFilters,
  brandCounts,
  bounds,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  brandCounts: [string, number][];
  bounds: [number, number];
}) {
  const [lo, hi] = filters.price;
  const [min, max] = bounds;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  const toggleBrand = (b: string) =>
    setFilters({
      ...filters,
      brands: filters.brands.includes(b)
        ? filters.brands.filter((x) => x !== b)
        : [...filters.brands, b],
    });

  return (
    <div className="space-y-10">
      <section>
        <h3 className="mb-4 text-[10px] uppercase tracking-[0.4em] text-gold">Momento</h3>
        <div className="grid grid-cols-2 border border-line">
          {USAGES.map((u) => {
            const active = filters.usage === u;
            return (
              <button
                key={u}
                type="button"
                aria-pressed={active}
                onClick={() => setFilters({ ...filters, usage: active ? null : u })}
                className={`flex items-center justify-center gap-2.5 px-4 py-3 text-[11px] uppercase tracking-[0.25em] transition-colors ${
                  active ? "bg-white/[0.06] text-foreground" : "text-moss hover:text-foreground"
                } ${u === "Día" ? "border-r border-line" : ""}`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full ${
                    active ? USAGE_STYLE[u] : "bg-white/10 text-moss"
                  }`}
                >
                  <UsageIcon usage={u} className="h-3.5 w-3.5" />
                </span>
                {u}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-baseline justify-between">
          <h3 className="text-[10px] uppercase tracking-[0.4em] text-gold">Precio</h3>
          <p className="font-display text-base text-foreground">
            ${lo} <span className="text-moss">—</span> ${hi}
          </p>
        </div>
        <div className="range-dual">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
          <div
            className="absolute top-1/2 h-px -translate-y-1/2 bg-gold"
            style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
          />
          <input
            type="range"
            min={min}
            max={max}
            step={5}
            value={lo}
            aria-label="Precio mínimo"
            onChange={(e) =>
              setFilters({ ...filters, price: [Math.min(Number(e.target.value), hi - 5), hi] })
            }
          />
          <input
            type="range"
            min={min}
            max={max}
            step={5}
            value={hi}
            aria-label="Precio máximo"
            onChange={(e) =>
              setFilters({ ...filters, price: [lo, Math.max(Number(e.target.value), lo + 5)] })
            }
          />
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-[10px] uppercase tracking-[0.4em] text-gold">Casa</h3>
        <ul className="space-y-1">
          {brandCounts.map(([b, n]) => {
            const active = filters.brands.includes(b);
            return (
              <li key={b}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleBrand(b)}
                  className="group flex w-full items-center gap-3 py-2 text-left"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                      active ? "border-gold bg-gold" : "border-moss/50 group-hover:border-gold"
                    }`}
                  >
                    {active && <Icon d="m5 12 5 5 9-10" className="h-3 w-3 text-background" />}
                  </span>
                  <span
                    className={`flex-1 text-sm transition-colors ${
                      active ? "text-foreground" : "text-moss group-hover:text-foreground"
                    }`}
                  >
                    {b}
                  </span>
                  <span className="text-xs text-moss/70">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function CatalogExplorer({
  products,
  params = null,
}: {
  products: Product[];
  /** Filtros de la URL. Sin ellos (render inicial) se muestra toda la colección. */
  params?: ReadonlyURLSearchParams | null;
}) {
  const bounds = useMemo<[number, number]>(() => {
    const prices = products.flatMap((p) => (p.price != null ? [p.price] : []));
    return [Math.floor(Math.min(...prices) / 5) * 5, Math.ceil(Math.max(...prices) / 5) * 5];
  }, [products]);

  const initial: Filters = { query: "", gender: null, usage: null, brands: [], price: bounds };
  const brandList = useMemo(() => [...new Set(products.map((p) => p.brand))], [products]);
  const fromParams = (sp: ReadonlyURLSearchParams | null) => {
    if (!sp) return { filters: initial, sort: "default" };
    const { sort, ...f } = parseCatalogParams(sp, brandList, bounds);
    return { filters: f as Filters, sort };
  };
  const [filters, setFilters] = useState<Filters>(() => fromParams(params).filters);
  const [sort, setSort] = useState(() => fromParams(params).sort);

  // Mantiene la URL al día con la selección, para poder compartirla.
  const lastWritten = useRef<string | null>(null);
  const paramsStr = params?.toString() ?? "";
  const [seenParams, setSeenParams] = useState(paramsStr);
  if (params && paramsStr !== seenParams) {
    // La URL cambió desde fuera (p. ej. el enlace “Catálogo” del menú): se adopta esa selección.
    setSeenParams(paramsStr);
    if (paramsStr !== lastWritten.current) {
      const next = fromParams(params);
      setFilters(next.filters);
      setSort(next.sort);
    }
  }
  useEffect(() => {
    if (!params) return;
    const qs = catalogQueryString({ ...filters, sort }, bounds);
    const url = qs ? `/catalogo?${qs}` : "/catalogo";
    lastWritten.current = new URLSearchParams(qs).toString();
    if (window.location.pathname + window.location.search !== url) {
      window.history.replaceState(window.history.state, "", url);
    }
    try {
      sessionStorage.setItem(LAST_CATALOG_KEY, url);
    } catch {}
  }, [filters, sort, bounds, params]);
  const [drawer, setDrawer] = useState(false);
  const drawerExit = useExit(drawer);
  const deferredQuery = useDeferredValue(filters.query);
  const stale = deferredQuery !== filters.query;

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const brandCounts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.brand, (m.get(p.brand) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [products]);

  const priceActive = filters.price[0] !== bounds[0] || filters.price[1] !== bounds[1];

  const filtered = useMemo(() => {
    const q = normalize(deferredQuery.trim());
    const [lo, hi] = filters.price;
    const list = products.filter(
      (p) =>
        (!q || normalize(`${p.brand} ${p.name}`).includes(q)) &&
        (!filters.gender || p.gender === filters.gender || !!p.alsoIn?.includes(filters.gender)) &&
        (!filters.usage || p.usage === filters.usage) &&
        (!filters.brands.length || filters.brands.includes(p.brand)) &&
        (p.price == null ? !priceActive : p.price >= lo && p.price <= hi),
    );
    if (sort === "price-asc") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    else if (sort === "price-desc") list.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    // Los agotados siempre al final.
    list.sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0));
    return list;
  }, [products, filters, deferredQuery, sort, priceActive]);

  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (filters.usage)
    chips.push({ key: "u", label: filters.usage, clear: () => setFilters({ ...filters, usage: null }) });
  if (priceActive)
    chips.push({
      key: "p",
      label: `$${filters.price[0]} – $${filters.price[1]}`,
      clear: () => setFilters({ ...filters, price: bounds }),
    });
  filters.brands.forEach((b) =>
    chips.push({
      key: b,
      label: b,
      clear: () => setFilters({ ...filters, brands: filters.brands.filter((x) => x !== b) }),
    }),
  );
  const activeCount = chips.length;
  const anything = activeCount > 0 || filters.gender || filters.query;
  const reset = () => setFilters(initial);

  return (
    <>
      {/* Pestañas de género */}
      <nav aria-label="Género" className="border-b border-line">
        <div className="mx-auto flex w-full max-w-7xl justify-between gap-4 overflow-x-auto px-5 sm:justify-start sm:gap-8 sm:px-6 lg:gap-12 lg:px-10">
          {GENDER_TABS.map((t) => {
            const active = filters.gender === t.value;
            return (
              <button
                key={t.label}
                type="button"
                aria-pressed={active}
                onClick={() => setFilters({ ...filters, gender: t.value })}
                className={`relative shrink-0 py-4 text-[11px] uppercase tracking-[0.2em] transition-colors sm:py-5 sm:text-[12px] sm:tracking-[0.3em] ${
                  active ? "text-gold" : "text-moss hover:text-foreground"
                }`}
              >
                {t.label}
                <span
                  className={`absolute inset-x-0 -bottom-px h-px bg-gold transition-transform duration-500 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </nav>

      {/* Barra de herramientas fija */}
      <div className="sticky top-20 z-30 border-b border-line bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-6 py-3 lg:px-10">
          <div className="relative flex-1">
            <Icon d={ICON_SEARCH} className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
              placeholder="Buscar perfume"
              aria-label="Buscar perfume"
              className="w-full border border-line bg-white/[0.02] py-3 pl-11 pr-11 text-sm text-foreground placeholder:text-moss/70 transition-colors focus:border-gold focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => setFilters({ ...filters, query: "" })}
                aria-label="Borrar búsqueda"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-moss transition-colors hover:text-gold focus-visible:text-gold focus-visible:outline-none"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </div>
          <label className="hidden items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-moss md:flex">
            Ordenar
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-line bg-background px-3 py-3 text-xs normal-case tracking-normal text-foreground focus:border-gold focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="flex items-center gap-2 border border-line px-4 py-3 text-[11px] uppercase tracking-[0.25em] text-foreground transition-colors hover:border-gold lg:hidden"
          >
            <Icon d={ICON_SLIDERS} />
            Filtros
            {activeCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center bg-gold text-[10px] text-background">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-10 lg:grid-cols-[250px_1fr] lg:px-10 lg:py-14">
        <aside className="hidden lg:block">
          <div className="sticky top-40 max-h-[calc(100vh-11rem)] overflow-y-auto pr-4">
            <FilterPanel filters={filters} setFilters={setFilters} brandCounts={brandCounts} bounds={bounds} />
          </div>
        </aside>

        <div>
          <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="text-[11px] uppercase tracking-[0.3em] text-moss" aria-live="polite">
              {anything ? (
                <>
                  <span className="text-foreground">{filtered.length}</span>{" "}
                  {filtered.length === 1 ? "resultado" : "resultados"}
                </>
              ) : (
                "Toda la colección"
              )}
            </p>
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={c.clear}
                className="flex items-center gap-2 border border-gold/40 px-3 py-1.5 text-[11px] tracking-[0.1em] text-gold transition-colors hover:bg-gold/10"
              >
                {c.label}
                <Icon d={ICON_X} className="h-3 w-3" />
                <span className="sr-only">Quitar filtro</span>
              </button>
            ))}
            {(anything || sort !== "default") && (
              <ShareButton title="Selección de Trébol Perfumes" label="Compartir selección" className="sm:ml-auto" />
            )}
            {anything && (
              <button
                type="button"
                onClick={reset}
                className="text-[11px] uppercase tracking-[0.25em] text-moss underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Limpiar todo
              </button>
            )}
          </div>

          {filtered.length ? (
            <div
              key={`${filters.gender}-${filters.usage}-${filters.brands.join()}-${filters.price.join()}-${filters.query}-${sort}`}
              className={`grid grid-cols-2 gap-x-4 gap-y-10 transition-opacity duration-200 sm:gap-x-6 xl:grid-cols-3 xl:gap-x-8 xl:gap-y-14 ${stale ? "opacity-60" : "opacity-100"}`}
            >
              {filtered.map((p, i) => (
                <CatalogCard key={p.id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center border border-line px-6 py-24 text-center">
              <span className="h-px w-10 bg-gold/60" />
              <p className="mt-8 font-display text-3xl text-foreground">Sin resultados</p>
              <p className="mt-3 max-w-sm text-sm leading-7 text-moss">
                Ninguna fragancia coincide con tu búsqueda. Prueba quitando algún filtro.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-8 border border-gold px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-gold transition-colors hover:bg-gold hover:text-background"
              >
                Ver toda la colección
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Panel de filtros móvil */}
      {drawerExit.mounted && (
        <div className={`fixed inset-0 z-[60] lg:hidden ${drawerExit.closing ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Filtros">
          <button
            type="button"
            aria-label="Cerrar filtros"
            className="fade-bg absolute inset-0 bg-black/70"
            onClick={() => setDrawer(false)}
          />
          <div className="drawer-in absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col border-t border-gold/30 bg-background">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <p className="font-display text-2xl text-foreground">Filtros</p>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Cerrar" className="text-moss hover:text-foreground">
                <Icon d={ICON_X} className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-8">
              <FilterPanel filters={filters} setFilters={setFilters} brandCounts={brandCounts} bounds={bounds} />
            </div>
            <div className="grid grid-cols-[1fr_2fr] gap-3 border-t border-line px-6 py-4">
              <button
                type="button"
                onClick={reset}
                className="border border-line py-3.5 text-[11px] uppercase tracking-[0.25em] text-moss"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="bg-gold py-3.5 text-[11px] uppercase tracking-[0.25em] text-background"
              >
                {anything ? `Ver ${filtered.length} ${filtered.length === 1 ? "resultado" : "resultados"}` : "Ver colección"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
