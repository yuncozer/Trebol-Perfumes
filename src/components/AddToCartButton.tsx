"use client";

import { useCart } from "@/components/CartProvider";

export function AddToCartButton({ id, stock }: { id: string; stock: number }) {
  const { add, qtyOf, setOpen } = useCart();
  const qty = qtyOf(id);

  if (qty >= stock) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-3 whitespace-nowrap border border-gold px-6 py-4 text-[11px] uppercase tracking-[0.3em] text-gold transition-all hover:bg-gold/10 active:scale-[0.98] sm:flex-1"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m5 12 5 5 9-10" />
        </svg>
        {stock > 1 ? "Máximo en el carrito" : "En el carrito"} · Ver
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => add(id)}
      className="flex w-full items-center justify-center gap-3 whitespace-nowrap bg-gold px-6 py-4 text-[11px] uppercase tracking-[0.3em] text-background transition-all hover:bg-foreground active:scale-[0.98] sm:flex-1"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      Agregar al carrito
      {qty > 0 && <span className="border-l border-background/30 pl-3">{qty} en carrito</span>}
    </button>
  );
}
