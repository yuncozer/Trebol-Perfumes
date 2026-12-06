import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";

function Sun() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function Moon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

export function CatalogCard({ product, index }: { product: Product; index: number }) {
  return (
    <Link
      href={`/catalogo/${product.slug}`}
      className="card-in group flex flex-col focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
      style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
      aria-label={`Ver ${product.brand} ${product.name}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f3efe7] ring-1 ring-inset ring-gold/0 transition-all duration-500 group-hover:ring-gold/60">
        {product.image ? (
          <Image
            src={product.image}
            alt={`${product.name} de ${product.brand}`}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-contain p-6 mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.06] sm:p-8"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-forest-deep px-5 text-center">
            <span className="h-px w-8 bg-gold/60" />
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold">{product.brand}</p>
            <p className="font-display text-xl leading-tight text-foreground/90 sm:text-2xl">
              {product.name}
            </p>
            <span className="h-px w-8 bg-gold/60" />
          </div>
        )}
        <span className="absolute left-3 top-3 flex items-center gap-1.5 bg-background/85 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.25em] text-gold backdrop-blur-sm">
          {product.usage === "Día" ? <Sun /> : <Moon />}
          {product.usage}
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[10px] uppercase tracking-[0.3em] text-moss">{product.brand}</p>
        <h3 className="mt-1.5 font-display text-lg leading-snug text-foreground transition-colors group-hover:text-gold sm:text-xl">
          {product.name}
        </h3>
        <span className="mb-3 block" />
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
          <p className="font-display text-xl text-gold">${product.price}</p>
          <p className="text-[10px] uppercase tracking-[0.25em] text-moss">{product.gender}</p>
        </div>
      </div>
    </Link>
  );
}
