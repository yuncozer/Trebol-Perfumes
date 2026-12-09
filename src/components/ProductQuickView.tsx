"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { isSoldOut } from "@/data/products";
import { useExit } from "@/lib/useExit";
import { FadeImage } from "@/components/FadeImage";
import { AddToCartButton } from "@/components/AddToCartButton";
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

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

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

      <div className="quickview-in relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-gold/25 bg-[#0b0b0b] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] sm:grid sm:max-h-[86vh] sm:grid-cols-[0.95fr_1.05fr]">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-foreground/80 backdrop-blur transition-colors hover:text-gold"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {/* Imagen */}
        <div className="relative aspect-[5/4] shrink-0 bg-[#f3efe7] sm:aspect-auto sm:h-full sm:min-h-[460px]">
          {p.image ? (
            <FadeImage
              src={p.image}
              alt={`${p.name} de ${p.brand}`}
              fill
              sizes="(max-width: 640px) 100vw, 440px"
              className={`object-contain p-8 mix-blend-multiply sm:p-12 ${soldOut ? "opacity-60" : ""}`}
            />
          ) : (
            <ProductPlaceholder brand={p.brand} name={p.name} size="large" />
          )}
          <span className="absolute left-4 top-4">
            {soldOut ? <SoldOutBadge /> : p.usage && <UsageBadge usage={p.usage} />}
          </span>
        </div>

        {/* Detalles */}
        <div className="min-h-0 overflow-y-auto px-6 pb-6 pt-7 sm:px-9 sm:py-10">
          <p className="text-[10px] uppercase tracking-[0.4em] text-gold">{p.brand}</p>
          <h3 className="mt-3 pr-8 font-display text-3xl leading-tight text-foreground sm:text-4xl">{p.name}</h3>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {soldOut ? (
              <p className="font-display text-2xl italic text-foreground/50">Agotado</p>
            ) : (
              p.price != null && <p className="font-display text-3xl text-gold">${p.price}</p>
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

          <p className="mt-6 text-sm leading-7 text-foreground/80">{p.description}</p>

          {TIERS.some((t) => p.notes[t.key]?.length) && (
            <div className="mt-7 space-y-3">
              {TIERS.map(({ key, label }) =>
                p.notes[key]?.length ? (
                  <div key={key} className="grid grid-cols-[86px_1fr] items-baseline gap-3">
                    <p className="text-[9px] uppercase tracking-[0.3em] text-gold">{label}</p>
                    <p className="text-sm leading-6 text-foreground/85">{p.notes[key]!.join(" · ")}</p>
                  </div>
                ) : null,
              )}
            </div>
          )}

          {p.accords.length > 0 && (
            <ul className="mt-7 space-y-1">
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

          <div className="mt-8 flex flex-col gap-3">
            {soldOut ? (
              <a
                href={notifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center bg-gold px-6 py-4 text-[11px] font-medium uppercase tracking-[0.3em] text-black transition-colors hover:bg-[#d4b882]"
              >
                Avísame cuando vuelva
              </a>
            ) : (
              <AddToCartButton id={p.id} stock={p.stock} />
            )}
            <Link
              href={`/catalogo/${p.slug}`}
              className="flex items-center justify-center border border-line px-6 py-4 text-[11px] uppercase tracking-[0.3em] text-foreground transition-colors hover:border-gold hover:text-gold"
            >
              Ver ficha completa
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
