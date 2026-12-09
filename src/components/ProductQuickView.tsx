"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { isSoldOut } from "@/data/products";
import { useExit } from "@/lib/useExit";
import { lockScroll } from "@/lib/scrollLock";
import { FadeImage } from "@/components/FadeImage";
import { AddToCartButton } from "@/components/AddToCartButton";
import { useCart } from "@/components/CartProvider";
import { UsageBadge } from "@/components/UsageBadge";
import { ProductPlaceholder, SoldOutBadge } from "@/components/ProductPlaceholder";
import { CONTACT } from "@/data/contact";

const TIERS: { key: keyof Product["notes"]; label: string }[] = [
  { key: "top", label: "Salida" },
  { key: "heart", label: "Corazón" },
  { key: "base", label: "Fondo" },
  { key: "key", label: "Destacadas" },
];

/** Ficha comercial en modal (se abre desde la mesa giratoria del inicio). */
export function ProductQuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const open = product !== null;
  const { mounted, closing } = useExit(open, 320);
  // Conserva el último perfume para animar el cierre.
  const [shown, setShown] = useState<Product | null>(product);
  if (product && product !== shown) setShown(product);
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const cart = useCart();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  // Al agregar al carrito se abre el carrito: la ficha se cierra para dejarlo ver.
  useEffect(() => {
    if (cart.open && open) onClose();
  }, [cart.open, open, onClose]);

  // Deslizar hacia abajo para cerrar (móvil), desde el asa o la foto.
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);
  const onDragStart = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    drag.current = { y: e.clientY, t: performance.now(), dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = sheetRef.current;
    if (!d || !el) return;
    d.dy = Math.max(0, e.clientY - d.y);
    el.style.transition = "none";
    el.style.transform = `translateY(${d.dy}px)`;
  };
  const onDragEnd = () => {
    const d = drag.current;
    const el = sheetRef.current;
    drag.current = null;
    if (!d || !el) return;
    const speed = d.dy / Math.max(1, performance.now() - d.t); // px/ms
    el.style.transition = "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)";
    if (d.dy > 110 || (d.dy > 30 && speed > 0.5)) {
      el.style.transform = "translateY(100%)";
      onClose();
    } else {
      el.style.transform = "";
    }
  };

  if (!mounted || !shown) return null;
  const p = shown;
  const soldOut = isSoldOut(p);
  const notifyUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Hola Trébol Perfumes, me interesa el ${p.brand} ${p.name}. ¿Me avisan cuando vuelva a estar disponible?`,
  )}`;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6 ${closing ? "is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.brand} ${p.name}`}
    >
      <button type="button" aria-label="Cerrar" onClick={onClose} className="fade-bg absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div ref={sheetRef} className="relative w-full sm:max-w-4xl">
        <div className="quickview-in flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[22px] border-t border-gold/25 bg-[#0b0b0b] shadow-[0_-20px_80px_-20px_rgba(0,0,0,0.9)] sm:max-h-[86vh] sm:grid sm:grid-cols-[0.95fr_1.05fr] sm:rounded-none sm:border sm:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)]">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-foreground/85 backdrop-blur transition-colors hover:text-gold sm:right-4 sm:top-4"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          {/* Foto (en móvil también sirve de asa para deslizar y cerrar) */}
          <div
            className="relative h-[30dvh] max-h-[250px] min-h-[170px] shrink-0 touch-none bg-[#f3efe7] sm:h-auto sm:max-h-none sm:min-h-[460px] sm:touch-auto"
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            <span aria-hidden className="absolute left-1/2 top-2.5 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-black/25 sm:hidden" />
            {p.image ? (
              <FadeImage
                src={p.image}
                alt={`${p.name} de ${p.brand}`}
                fill
                sizes="(max-width: 640px) 100vw, 440px"
                className={`object-contain p-5 mix-blend-multiply sm:p-12 ${soldOut ? "opacity-60" : ""}`}
              />
            ) : (
              <ProductPlaceholder brand={p.brand} name={p.name} />
            )}
            <span className="absolute left-3 top-3 sm:left-4 sm:top-4">
              {soldOut ? <SoldOutBadge /> : p.usage && <UsageBadge usage={p.usage} />}
            </span>
          </div>

          {/* Detalles + acciones fijas al pie */}
          <div className="flex min-h-0 flex-1 flex-col sm:max-h-[86vh]">
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-5 sm:px-9 sm:pt-10">
              <p className="text-[10px] uppercase tracking-[0.4em] text-gold">{p.brand}</p>
              <h3 className="mt-2 pr-10 font-display text-[1.9rem] leading-tight text-foreground sm:mt-3 sm:text-4xl">{p.name}</h3>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-5 sm:gap-x-5">
                {soldOut ? (
                  <p className="font-display text-2xl italic text-foreground/50">Agotado</p>
                ) : (
                  p.price != null && <p className="font-display text-[1.75rem] text-gold sm:text-3xl">${p.price}</p>
                )}
                <span className="h-4 w-px bg-line" />
                <p className="text-[10px] uppercase tracking-[0.3em] text-moss">{p.gender}</p>
                {!soldOut && (
                  <>
                    <span className="h-4 w-px bg-line" />
                    <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
                      {p.stock === 1 ? "Última unidad" : `Quedan ${p.stock}`}
                    </p>
                  </>
                )}
              </div>

              <p className="mt-5 text-sm leading-7 text-foreground/80 sm:mt-6">{p.description}</p>

              {TIERS.some((t) => p.notes[t.key]?.length) && (
                <div className="mt-6 space-y-2.5 border-t border-line pt-5 sm:mt-7">
                  {TIERS.map(({ key, label }) =>
                    p.notes[key]?.length ? (
                      <div key={key} className="grid grid-cols-[78px_1fr] items-baseline gap-3 sm:grid-cols-[86px_1fr]">
                        <p className="text-[9px] uppercase tracking-[0.3em] text-gold">{label}</p>
                        <p className="text-sm leading-6 text-foreground/85">{p.notes[key]!.join(" · ")}</p>
                      </div>
                    ) : null,
                  )}
                </div>
              )}

              {p.accords.length > 0 && (
                <ul className="mt-6 space-y-1 sm:mt-7">
                  {p.accords.slice(0, 4).map((a, i) => (
                    <li
                      key={a.name}
                      className="accord-grow flex h-7 items-center px-3 text-[11px] font-medium text-black/80"
                      style={{ width: `${a.strength}%`, backgroundColor: a.color, animationDelay: `${180 + i * 90}ms` }}
                    >
                      {a.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex gap-2.5 border-t border-line bg-[#0b0b0b] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 sm:flex-col sm:gap-3 sm:px-9 sm:pb-8 sm:pt-5">
              <div className="min-w-0 flex-1 sm:flex-none [&>button]:px-4 sm:[&>button]:px-6">
                {soldOut ? (
                  <a
                    href={notifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center whitespace-nowrap bg-gold px-4 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-black transition-colors hover:bg-[#d4b882] sm:text-[11px] sm:tracking-[0.3em]"
                  >
                    Avísame cuando vuelva
                  </a>
                ) : (
                  <AddToCartButton id={p.id} stock={p.stock} />
                )}
              </div>
              <Link
                href={`/catalogo/${p.slug}`}
                aria-label="Ver ficha completa"
                className="flex shrink-0 items-center justify-center gap-2 border border-line px-4 py-4 text-[10px] uppercase tracking-[0.25em] text-foreground transition-colors hover:border-gold hover:text-gold sm:px-6 sm:text-[11px] sm:tracking-[0.3em]"
              >
                <span className="sm:hidden">Ficha</span>
                <span className="hidden sm:inline">Ver ficha completa</span>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 sm:hidden" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
