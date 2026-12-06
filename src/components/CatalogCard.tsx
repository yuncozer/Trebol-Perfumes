import { FadeImage } from "@/components/FadeImage";
import Link from "next/link";
import { UsageBadge } from "@/components/UsageBadge";
import type { Product } from "@/data/products";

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
          <FadeImage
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
        <span className="absolute left-3 top-3">
          <UsageBadge usage={product.usage} />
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
