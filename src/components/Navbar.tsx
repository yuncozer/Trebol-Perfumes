"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { lockScroll } from "@/lib/scrollLock";

const links = [
  { href: "/#coleccion", label: "Colección" },
  { href: "/#experiencia", label: "Experiencia" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/contacto", label: "Contacto" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const cart = useCart();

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

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-10">
        <Link href="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <Image
            src="/logo-mark.png"
            alt=""
            width={221}
            height={260}
            priority
            className="h-10 w-auto sm:h-11"
          />
          <span className="flex flex-col items-center leading-none text-[#b98d43]">
            <span className="font-display text-2xl tracking-[0.04em] sm:text-[1.7rem]">
              Trébol
            </span>
            <span className="mt-1.5 pl-[0.5em] text-[9px] uppercase tracking-[0.5em]">
              Perfumes
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-10 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[12px] uppercase tracking-[0.28em] text-moss transition-colors duration-300 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/catalogo"
            className="hidden border border-line px-5 py-2.5 text-[11px] uppercase tracking-[0.3em] text-foreground transition-all duration-300 hover:border-gold hover:text-gold md:inline-block"
          >
            Explorar
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              cart.setOpen(true);
            }}
            aria-label={`Abrir carrito${cart.count ? `, ${cart.count} productos` : ""}`}
            className="relative flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-gold"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 8h14l-1 12H6L5 8ZM9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {cart.count > 0 && (
              <span key={cart.count} className="badge-bump absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-background">
                {cart.count}
              </span>
            )}
          </button>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center text-foreground md:hidden"
        >
          <span className="relative block h-3 w-6">
            <span
              className={`absolute left-0 h-px w-6 bg-current transition-all duration-300 ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 h-px w-6 bg-current transition-opacity duration-200 ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 h-px w-6 bg-current transition-all duration-300 ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
        </div>
      </nav>

    </header>
    {open && (
      <div className="fade-bg fixed inset-x-0 bottom-0 top-20 z-40 flex flex-col overflow-y-auto bg-background px-6 pb-10 pt-8 md:hidden">
        <div className="flex flex-1 flex-col justify-center gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-line py-5 font-display text-3xl text-foreground transition-colors active:text-gold"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <p className="text-center text-[10px] uppercase tracking-[0.35em] text-moss">
          San Cristóbal, Táchira
        </p>
      </div>
    )}
    </>
  );
}
