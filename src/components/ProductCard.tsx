import { FadeImage } from "@/components/FadeImage";
import Link from "next/link";
import type { Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/catalogo/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-white">
        {product.image ? (
          <FadeImage
            src={product.image}
            alt={`${product.name} de ${product.brand}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-forest-deep px-6 text-center">
            <p className="text-[11px] uppercase tracking-[0.35em] text-gold">{product.brand}</p>
            <p className="font-display text-3xl text-foreground/90">{product.name}</p>
          </div>
        )}
        <p className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.35em] text-black/60">
          {product.gender}{product.usage ? ` · ${product.usage}` : ""}
        </p>
      </div>
      <div className="flex items-start justify-between gap-4 border-b border-line py-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-moss">{product.brand}</p>
          <h3 className="mt-2 font-display text-2xl font-medium text-foreground">{product.name}</h3>
        </div>
        <p className="pt-1 font-display text-xl text-gold">${product.price}</p>
      </div>
    </Link>
  );
}
