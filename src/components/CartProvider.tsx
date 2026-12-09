"use client";

import { FadeImage } from "@/components/FadeImage";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartProduct } from "@/lib/catalog";
import { useExit } from "@/lib/useExit";
import { lockScroll } from "@/lib/scrollLock";

const WHATSAPP = "584120727876";
const STORAGE_KEY = "trebol-cart-v1";

type Line = { id: string; qty: number };


type CartCtx = {
  count: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (id: string) => void;
  qtyOf: (id: string) => number;
};

const Ctx = createContext<CartCtx | null>(null);

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart fuera de CartProvider");
  return c;
}

export function CartProvider({
  products,
  children,
}: {
  products: CartProduct[];
  children: React.ReactNode;
}) {
  // El máximo por perfume es el stock disponible de cada referencia.
  const maxFor = useCallback((id: string) => products.find((p) => p.id === id)?.stock ?? 0, [products]);
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const { mounted, closing } = useExit(open);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Line[];
      setLines(
        raw
          .map((l) => ({ ...l, qty: Math.min(maxFor(l.id), l.qty) }))
          .filter((l) => l.qty > 0),
      );
    } catch {}
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const add = useCallback((id: string) => {
    if (maxFor(id) <= 0) return;
    setLines((ls) => {
      const found = ls.find((l) => l.id === id);
      if (!found) return [...ls, { id, qty: 1 }];
      return ls.map((l) => (l.id === id ? { ...l, qty: Math.min(maxFor(id), l.qty + 1) } : l));
    });
    setOpen(true);
  }, [maxFor]);

  const setQty = (id: string, qty: number) =>
    setLines((ls) =>
      qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty: Math.min(maxFor(id), qty) } : l)),
    );

  const items = useMemo(
    () =>
      lines.flatMap((l) => {
        const product = products.find((p) => p.id === l.id);
        return product ? [{ product, qty: Math.min(l.qty, product.stock) }] : [];
      }).filter((i) => i.qty > 0),
    [lines, products],
  );
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * (i.product.price ?? 0), 0);

  const message = [
    "Hola Trébol Perfumes, quisiera concretar la compra de los siguientes perfumes:",
    "",
    ...items.map((i) => `• ${i.qty > 1 ? `${i.qty} x ` : ""}${i.product.brand} ${i.product.name} — $${(i.product.price ?? 0) * i.qty}`),
    "",
    `Total: $${total}`,
    "",
    "Quedo atento(a) para coordinar el pago y la entrega. ¡Gracias!",
  ].join("\n");
  const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  const value = useMemo<CartCtx>(
    () => ({ count, open, setOpen, add, qtyOf: (id) => lines.find((l) => l.id === id)?.qty ?? 0 }),
    [count, open, add, lines],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {mounted && (
        <div className={`fixed inset-0 z-[70] ${closing ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-label="Carrito">
          <button type="button" aria-label="Cerrar carrito" className="fade-bg absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="cart-in absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-gold/30 bg-background">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <p className="font-display text-2xl text-foreground">
                Tu carrito{count > 0 && <span className="ml-2 text-base text-moss">({count})</span>}
              </p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center text-moss hover:text-foreground">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <span className="h-px w-10 bg-gold/60" />
                <p className="mt-8 font-display text-2xl text-foreground">Tu carrito está vacío</p>
                <p className="mt-3 text-sm leading-7 text-moss">Explora la colección y agrega los perfumes que te gusten.</p>
                <Link
                  href="/catalogo"
                  onClick={() => setOpen(false)}
                  className="mt-8 border border-gold px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-gold transition-colors hover:bg-gold hover:text-background"
                >
                  Ver catálogo
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  {items.map(({ product, qty }) => (
                    <li key={product.id} className="flex gap-4 py-5">
                      <Link href={`/catalogo/${product.slug}`} onClick={() => setOpen(false)} className="relative h-24 w-20 shrink-0 bg-[#f3efe7]">
                        {product.image && (
                          <FadeImage src={product.image} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
                        )}
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="text-[10px] uppercase tracking-[0.28em] text-moss">{product.brand}</p>
                        <p className="mt-1 font-display text-lg leading-snug text-foreground">{product.name}</p>
                        <div className="mt-auto flex items-center justify-between pt-3">
                          {product.stock > 1 ? (
                          <div className="flex items-center border border-line">
                            <button type="button" aria-label="Quitar uno" onClick={() => setQty(product.id, qty - 1)} className="h-8 w-8 text-moss hover:text-foreground">
                              −
                            </button>
                            <span className="w-7 text-center text-sm text-foreground" aria-live="polite">{qty}</span>
                            <button type="button" aria-label="Agregar uno" onClick={() => setQty(product.id, qty + 1)} disabled={qty >= product.stock} className="h-8 w-8 text-moss hover:text-foreground disabled:opacity-30">
                              +
                            </button>
                          </div>
                          ) : (
                            <p className="text-[10px] uppercase tracking-[0.25em] text-moss">Última unidad</p>
                          )}
                          <p className="font-display text-lg text-gold">${(product.price ?? 0) * qty}</p>
                        </div>
                      </div>
                      <button type="button" aria-label={`Eliminar ${product.name}`} onClick={() => setQty(product.id, 0)} className="self-start p-1 text-moss/70 hover:text-foreground">
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line px-6 pb-6 pt-5">
                  <div className="flex items-baseline justify-between">
                    <p className="text-[11px] uppercase tracking-[0.3em] text-moss">Total</p>
                    <p className="font-display text-3xl text-gold">${total}</p>
                  </div>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 flex items-center justify-center gap-3 bg-gold px-6 py-4 text-[11px] uppercase tracking-[0.3em] text-background transition-all active:scale-[0.98] hover:bg-foreground"
                  >
                    Concretar Compra
                  </a>
                  <p className="mt-3 text-center text-xs leading-6 text-moss">
                    Te llevamos a WhatsApp con tu pedido ya escrito para coordinar pago y entrega.
                  </p>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </Ctx.Provider>
  );
}
