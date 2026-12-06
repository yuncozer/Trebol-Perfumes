import Image from "next/image";
import type { Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-forest-deep">
        {product.image ? (
          <Image
            src={product.image}
            alt={`${product.name} de ${product.brand}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 border border-gold/15 bg-[radial-gradient(ellipse_at_center,rgba(13,82,21,0.35),rgba(8,8,8,0)_70%)] px-6 text-center">
            <p className="text-[11px] uppercase tracking-[0.35em] text-gold">{product.brand}</p>
            <p className="font-display text-3xl text-foreground/90">{product.name}</p>
          </div>
        )}
      </div>
      <div className="flex items-start justify-between gap-4 border-b border-line py-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-moss">{product.brand}</p>
          <h3 className="mt-2 font-display text-2xl font-medium text-foreground">{product.name}</h3>
        </div>
        <p className="pt-1 font-display text-xl text-gold">${product.price}</p>
      </div>
    </article>
  );
}
