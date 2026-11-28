import Image from "next/image";
import type { Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-forest-deep">
        <Image
          src={product.image}
          alt={`${product.name} de ${product.brand}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/45 via-transparent to-transparent" />
        <p className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.35em] text-foreground/80">
          {product.category}
        </p>
      </div>
      <div className="flex items-start justify-between gap-4 border-b border-line py-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-moss">{product.brand}</p>
          <h3 className="mt-2 font-display text-2xl font-medium text-foreground">{product.name}</h3>
          <p className="mt-2 text-sm text-moss">{product.notes}</p>
        </div>
        <p className="pt-1 font-display text-xl text-gold">${product.price}</p>
      </div>
    </article>
  );
}
