import { FadeImage } from "@/components/FadeImage";
import Link from "next/link";
import { UsageBadge } from "@/components/UsageBadge";
import { ProductPlaceholder, SoldOutBadge } from "@/components/ProductPlaceholder";
import { isSoldOut, type Product } from "@/data/products";

export function CatalogCard({ product, index }: { product: Product; index: number }) {
  const soldOut = isSoldOut(product);
  return (
    <Link
      href={`/catalogo/${product.slug}`}
      className="card-in group flex flex-col focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
      style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
      aria-label={`Ver ${product.brand} ${product.name}${soldOut ? " (agotado)" : ""}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f3efe7] ring-1 ring-inset ring-gold/0 transition-all duration-500 group-hover:ring-gold/60">
        {product.image ? (
          <FadeImage
            src={product.image}
            alt={`${product.name} de ${product.brand}`}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className={`object-contain p-6 mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.06] sm:p-8 ${soldOut ? "opacity-50 grayscale" : ""}`}
          />
        ) : (
          <ProductPlaceholder brand={product.brand} name={product.name} />
        )}
        {product.usage && !soldOut && (
          <span className="absolute left-3 top-3">
            <UsageBadge usage={product.usage} />
          </span>
        )}
        {soldOut && (
          <span className="absolute left-3 top-3">
            <SoldOutBadge />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[10px] uppercase tracking-[0.3em] text-moss">{product.brand}</p>
        <h3 className={`mt-1.5 font-display text-lg leading-snug transition-colors group-hover:text-gold ${soldOut ? "text-foreground/60" : "text-foreground"} sm:text-xl`}>
          {product.name}
        </h3>
        <span className="mb-3 block" />
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
          {soldOut ? (
            <p className="font-display text-base italic text-moss">Agotado</p>
          ) : (
            <p className="font-display text-xl text-gold">${product.price}</p>
          )}
          <p className="text-[10px] uppercase tracking-[0.25em] text-moss">{product.gender}</p>
        </div>
      </div>
    </Link>
  );
}
