"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = scrolled / total;

      if (mediaRef.current) {
        mediaRef.current.style.transform = `scale(${1.04 + p * 0.08}) translate3d(0, ${p * 36}px, 0)`;
      }
      if (contentRef.current) {
        contentRef.current.style.transform = `translate3d(0, ${p * -52}px, 0)`;
        contentRef.current.style.opacity = `${1 - p * 0.55}`;
      }
      if (asideRef.current) {
        asideRef.current.style.transform = `translate3d(0, ${p * -28}px, 0)`;
        asideRef.current.style.opacity = `${1 - p * 0.35}`;
      }
      if (veilRef.current) {
        veilRef.current.style.opacity = `${0.15 + p * 0.55}`;
      }
      if (scrollRef.current) {
        scrollRef.current.style.opacity = `${1 - p * 2.2}`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-[135svh] overflow-clip">
      <div className="sticky top-0 flex h-[100svh] items-end overflow-hidden pt-20">
        <div ref={mediaRef} className="absolute inset-0 will-change-transform" aria-hidden="true">
          <Image
            src="https://images.pexels.com/photos/29805437/pexels-photo-29805437.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="Frasco de perfume en ambiente oscuro"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(13,82,21,0.18),rgba(8,8,8,0.74)_55%,rgba(8,8,8,0.97))]" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        </div>
        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 bg-background opacity-[0.15] will-change-[opacity]"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-7xl gap-16 px-6 pb-20 pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:pb-28">
          <div ref={contentRef} className="max-w-3xl will-change-[transform,opacity]">
            <p className="hero-reveal hero-reveal-1 text-[11px] uppercase tracking-[0.5em] text-gold">
              Perfumería al detal · San Cristóbal, Táchira
            </p>
            <h1 className="hero-reveal hero-reveal-2 mt-8 font-display text-[3.5rem] leading-[0.92] tracking-[-0.015em] text-foreground sm:text-7xl lg:text-[6.5rem]">
              El arte de
              <span className="block text-foreground/90">dejar huella.</span>
            </h1>
            <p className="hero-reveal hero-reveal-3 mt-8 max-w-xl text-[15px] leading-8 text-moss sm:text-lg">
              Una curaduría de fragancias selectas para quienes entienden que el perfume no se
              usa: se habita. Descubre Trébol, donde la elegancia encuentra su esencia.
            </p>
            <div className="hero-reveal hero-reveal-4 mt-12 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center bg-foreground px-8 py-4 text-[11px] uppercase tracking-[0.32em] text-background transition-all duration-500 hover:bg-gold"
              >
                Ver catálogo
              </Link>
              <a
                href="#coleccion"
                className="inline-flex items-center justify-center border border-line px-8 py-4 text-[11px] uppercase tracking-[0.32em] text-foreground transition-all duration-500 hover:border-gold hover:text-gold"
              >
                Nuestra colección
              </a>
            </div>
          </div>

          <div
            ref={asideRef}
            className="hidden will-change-[transform,opacity] lg:flex lg:items-end lg:justify-end"
          >
            <div className="hero-reveal hero-reveal-4 w-full max-w-sm border border-gold/25 bg-black/35 p-8 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.35em] text-gold/80">La casa</p>
              <p className="mt-5 font-display text-3xl leading-tight text-foreground">
                Fragancias con carácter, presencia y sobriedad.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-gold/20 pt-6">
                {[
                  { value: "01", label: "Curaduría selecta" },
                  { value: "02", label: "Atención personal" },
                  { value: "03", label: "Detalle premium" },
                ].map((item) => (
                  <div key={item.value}>
                    <p className="font-display text-2xl text-gold">{item.value}</p>
                    <p className="mt-2 text-[10px] leading-5 uppercase tracking-[0.22em] text-moss">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
          aria-hidden="true"
        >
          <span className="text-[10px] uppercase tracking-[0.4em] text-moss">Deslizar</span>
          <span className="h-12 w-px bg-gradient-to-b from-gold/60 to-transparent" />
        </div>
      </div>
    </section>
  );
}
