"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { isSoldOut } from "@/data/products";
import { cutoutImage } from "@/lib/cutout";
import { ProductQuickView } from "@/components/ProductQuickView";

/** Inclinación de la cámara: se ve la mesa ligeramente desde arriba. */
const TILT = 13;
/** Los frascos se dibujan a esta escala y se reducen (evita que se vean pixelados). */
const SUPERSAMPLE = 2;
/** Giro automático en reposo (grados por segundo). */
const IDLE_SPEED = 7;

type Dims = { R: number; H: number; W: number; D: number; height: number };

function dimsFor(width: number): Dims {
  const H = Math.round(Math.min(300, Math.max(140, width * 0.24)));
  const W = Math.round(H * 0.82);
  // Que los frascos de los lados y la mesa quepan siempre en pantalla.
  const R = Math.round(Math.max(80, Math.min(340, width * 0.27, width / 2 - W / 2 - 10)));
  const D = Math.round(Math.min(R * 2 + H * 0.95, width - 8));
  return { H, W, R, D, height: Math.round(H + R * 0.62 + 90) };
}

/** Tras una interacción, el giro automático espera unos segundos. */
const pauseIdle = (s: { pausedUntil: number }) => {
  s.pausedUntil = performance.now() + 7000;
};

const nearest = (from: number, target: number) => target + 360 * Math.round((from - target) / 360);

function Bottle({ product, onReady }: { product: Product; onReady: () => void }) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    if (!product.image) return;
    cutoutImage(product.image)
      .then((s) => alive && setSrc(s))
      .catch(() => alive && setFailed(true))
      .finally(() => alive && onReady());
    return () => {
      alive = false;
    };
  }, [product.image, onReady]);

  if (!product.image || failed) {
    // Sin foto (o sin poder recortarla): tarjeta marfil como en el catálogo.
    return (
      <div className="absolute inset-x-[8%] bottom-0 top-[12%] flex flex-col items-center justify-center gap-2 bg-[#f3efe7] px-3 text-center shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt="" className="h-full w-full object-contain mix-blend-multiply" draggable={false} />
        ) : (
          <>
            <span className="text-[8px] uppercase tracking-[0.3em] text-[#8a6a33]">{product.brand}</span>
            <span className="font-display text-lg leading-tight text-[#2b2418]">{product.name}</span>
          </>
        )}
      </div>
    );
  }
  if (!src) return <span className="skeleton absolute inset-x-[22%] bottom-0 top-[20%] opacity-30" />;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        draggable={false}
        className="turntable-pop absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)]"
      />
      {/* Reflejo sutil sobre la mesa lacada */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        aria-hidden
        draggable={false}
        className="pointer-events-none absolute inset-x-0 top-full h-full w-full -scale-y-100 object-contain object-bottom opacity-[0.13] [mask-image:linear-gradient(to_top,black,transparent_38%)]"
      />
    </>
  );
}

export function FeaturedTurntable({ products }: { products: Product[] }) {
  const n = products.length;
  const step = 360 / Math.max(1, n);

  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const [dims, setDims] = useState<Dims>(() => dimsFor(1100));
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [, setLoaded] = useState(0);
  const onReady = useCallback(() => setLoaded((x) => x + 1), []);

  // Estado de la animación (fuera de React para no re-renderizar cada fotograma).
  const anim = useRef({
    angle: 0,
    target: null as number | null,
    pendingOpen: null as number | null,
    dragging: false,
    dragFrom: 0,
    dragAngle: 0,
    moved: false,
    hover: false,
    visible: true,
    pausedUntil: 0,
    reduced: false,
    front: 0,
    open: false,
  });
  useEffect(() => {
    anim.current.open = open !== null;
  }, [open]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setDims(dimsFor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const apply = useCallback(() => {
    const a = anim.current.angle;
    const stage = stageRef.current;
    if (stage) stage.style.transform = `rotateX(${-TILT}deg) rotateY(${a}deg)`;
    let best = 0;
    let bestCos = -2;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      const w = a + i * step;
      const c = Math.cos((w * Math.PI) / 180);
      if (c > bestCos) {
        bestCos = c;
        best = i;
      }
      // Cada frasco mira siempre a la cámara (billboard) y se oscurece al alejarse.
      // Se dibuja al doble de tamaño y se reduce: así queda nítido al acercarse en 3D.
      el.style.transform = `rotateY(${i * step}deg) translateZ(${dims.R}px) rotateY(${-w}deg) rotateX(${TILT}deg) scale(${1 / SUPERSAMPLE})`;
      const f = (c + 1) / 2;
      el.style.filter = `brightness(${(0.42 + 0.58 * f).toFixed(3)}) saturate(${(0.7 + 0.3 * f).toFixed(3)})`;
      el.style.zIndex = String(Math.round(f * 100));
    });
    if (best !== anim.current.front) {
      anim.current.front = best;
      setFront(best);
    }
  }, [dims.R, step]);

  // Bucle de animación.
  useEffect(() => {
    const s = anim.current;
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => (s.visible = e.isIntersecting), { rootMargin: "100px" });
    if (wrapRef.current) io.observe(wrapRef.current);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (s.visible && !s.dragging) {
        if (s.target !== null) {
          const k = s.reduced ? 1 : 1 - Math.exp(-dt * 5.5);
          s.angle += (s.target - s.angle) * k;
          if (Math.abs(s.target - s.angle) < 0.08) {
            s.angle = s.target;
            s.target = null;
            if (s.pendingOpen !== null) {
              const i = s.pendingOpen;
              s.pendingOpen = null;
              setOpen(i);
            }
          }
        } else if (!s.reduced && !s.hover && !s.open && now > s.pausedUntil && n > 1) {
          s.angle -= IDLE_SPEED * dt;
        }
      }
      apply();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [apply, n]);

  const rotateTo = (i: number, thenOpen: boolean) => {
    const s = anim.current;
    s.target = nearest(s.angle, -i * step);
    s.pendingOpen = thenOpen ? i : null;
    pauseIdle(s);
  };

  const select = (i: number) => {
    const s = anim.current;
    const w = (((s.angle + i * step) % 360) + 540) % 360 - 180; // −180..180
    if (Math.abs(w) < 4 && s.target === null) setOpen(i);
    else rotateTo(i, true);
  };

  const spin = (dir: 1 | -1) => {
    const s = anim.current;
    const base = s.target ?? s.angle;
    const i = (((Math.round(-base / step) + dir) % n) + n) % n;
    s.target = nearest(base, -i * step);
    s.pendingOpen = null;
    pauseIdle(s);
  };

  // Arrastre con dedo o cursor.
  const onPointerDown = (e: React.PointerEvent) => {
    const s = anim.current;
    s.dragging = true;
    s.moved = false;
    s.dragFrom = e.clientX;
    s.dragAngle = s.target ?? s.angle;
    s.target = null;
    s.pendingOpen = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = anim.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.dragFrom;
    if (!s.moved && Math.abs(dx) > 6) {
      s.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (s.moved) s.angle = s.dragAngle + dx * (180 / Math.max(260, dims.R * 2.4));
  };
  const onPointerUp = () => {
    const s = anim.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (s.moved) {
      s.target = nearest(s.angle, Math.round(s.angle / step) * step);
      pauseIdle(s);
    }
  };

  const current = products[front];

  return (
    <div className="relative">
      {/* Luz cenital */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full max-w-3xl bg-[radial-gradient(closest-side,rgba(194,164,109,0.16),transparent)]"
      />

      <div
        ref={wrapRef}
        className="relative select-none touch-pan-y"
        style={{ height: dims.height, perspective: 1500, perspectiveOrigin: "50% 28%" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={(e) => e.pointerType === "mouse" && (anim.current.hover = true)}
        onPointerLeave={(e) => {
          anim.current.hover = false;
          onPointerUp();
          void e;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") spin(-1);
          if (e.key === "ArrowRight") spin(1);
        }}
        role="group"
        aria-roledescription="carrusel"
        aria-label="Selección destacada: gira la mesa o toca un perfume para ver su ficha"
      >
        <div
          ref={stageRef}
          className="absolute left-1/2"
          style={{ top: dims.H + 34, width: 0, height: 0, transformStyle: "preserve-3d" }}
        >
          {/* Canto de la mesa */}
          <div
            aria-hidden
            className="absolute rounded-full bg-[#050505]"
            style={{
              width: dims.D,
              height: dims.D,
              left: -dims.D / 2,
              top: -dims.D / 2,
              transform: "translateY(14px) rotateX(90deg)",
              boxShadow: "0 0 0 1px rgba(194,164,109,0.35), 0 40px 90px 10px rgba(0,0,0,0.85)",
            }}
          />
          {/* Superficie: laca negra con filetes dorados que dejan ver el giro */}
          <div
            aria-hidden
            className="absolute overflow-hidden rounded-full"
            style={{
              width: dims.D,
              height: dims.D,
              left: -dims.D / 2,
              top: -dims.D / 2,
              transform: "rotateX(90deg)",
              background:
                "radial-gradient(circle at 50% 50%, #1b1813 0%, #0f0e0b 55%, #0a0908 70%, #16130e 71.5%, #0b0a08 73%)",
              boxShadow: "inset 0 0 0 1.5px rgba(194,164,109,0.55), inset 0 0 60px rgba(0,0,0,0.9)",
            }}
          >
            <div
              className="absolute inset-[3%] rounded-full opacity-70"
              style={{
                background:
                  "repeating-conic-gradient(from 0deg, rgba(194,164,109,0.22) 0deg 0.5deg, transparent 0.5deg 10deg)",
                WebkitMaskImage: "radial-gradient(circle, transparent 0 88%, black 88.5% 92%, transparent 92.5%)",
                maskImage: "radial-gradient(circle, transparent 0 88%, black 88.5% 92%, transparent 92.5%)",
              }}
            />
            <div className="absolute inset-[22%] rounded-full border border-gold/15" />
            <div className="absolute inset-[46%] rounded-full bg-gold/10" />
            {/* Sombras de contacto de cada frasco */}
            {products.map((p, i) => {
              const rad = (i * step * Math.PI) / 180;
              return (
                <span
                  key={p.id}
                  className="absolute rounded-full bg-black/70 blur-md"
                  style={{
                    width: dims.W * 0.85,
                    height: dims.W * 0.38,
                    left: dims.D / 2 + dims.R * Math.sin(rad) - dims.W * 0.425,
                    top: dims.D / 2 + dims.R * Math.cos(rad) - dims.W * 0.19,
                    transform: `rotate(${-i * step}deg)`,
                  }}
                />
              );
            })}
          </div>

          {/* Perfumes */}
          {products.map((p, i) => (
            <a
              key={p.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              href={`/catalogo/${p.slug}`}
              onClick={(e) => {
                e.preventDefault();
                if (anim.current.moved) return;
                select(i);
              }}
              aria-label={`${p.brand} ${p.name}${isSoldOut(p) ? " (agotado)" : ""}: ver ficha`}
              className="absolute block cursor-pointer outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-gold"
              style={{
                width: dims.W * SUPERSAMPLE,
                height: dims.H * SUPERSAMPLE,
                left: (-dims.W * SUPERSAMPLE) / 2,
                top: -dims.H * SUPERSAMPLE,
                transformOrigin: "50% 100%",
                transformStyle: "flat",
              }}
              draggable={false}
            >
              <Bottle product={p} onReady={onReady} />
            </a>
          ))}
        </div>
      </div>

      {/* Leyenda del perfume que está al frente */}
      {current && (
        <div className="relative mx-auto -mt-2 flex max-w-xl items-center justify-between gap-4 px-2">
          <button
            type="button"
            onClick={() => spin(-1)}
            aria-label="Girar a la izquierda"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-moss transition-colors hover:border-gold hover:text-gold"
          >
            ‹
          </button>
          <button type="button" onClick={() => select(front)} className="group min-w-0 flex-1 text-center">
            <p key={`b-${current.id}`} className="turntable-caption text-[10px] uppercase tracking-[0.35em] text-moss">
              {current.brand}
            </p>
            <p
              key={`n-${current.id}`}
              className="turntable-caption mt-2 truncate font-display text-2xl text-foreground transition-colors group-hover:text-gold sm:text-3xl"
            >
              {current.name}
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-gold">
              {isSoldOut(current) ? "Agotado" : current.price != null ? `$${current.price}` : ""}
              <span className="text-moss"> · Ver ficha</span>
            </p>
          </button>
          <button
            type="button"
            onClick={() => spin(1)}
            aria-label="Girar a la derecha"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-moss transition-colors hover:border-gold hover:text-gold"
          >
            ›
          </button>
        </div>
      )}
      <p className="mt-6 text-center text-[10px] uppercase tracking-[0.35em] text-moss/70">
        Desliza para girar · Toca un perfume para descubrirlo
      </p>

      <ProductQuickView product={open !== null ? products[open] : null} onClose={() => setOpen(null)} />
    </div>
  );
}
