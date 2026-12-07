"use client";

import { useState } from "react";
import { usePathname, useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import { CatalogExplorer } from "@/components/CatalogExplorer";
import type { Product } from "@/data/products";

export function CatalogExplorerFromUrl({ products }: { products: Product[] }) {
  const sp = useSearchParams();
  const pathname = usePathname();
  // Next conserva esta página oculta mientras se ve la ficha de un perfume; en ese
  // tiempo la URL es otra, así que se mantiene la última selección del catálogo.
  const [params, setParams] = useState<ReadonlyURLSearchParams>(sp);
  if (pathname === "/catalogo" && sp.toString() !== params.toString()) setParams(sp);
  return <CatalogExplorer products={products} params={params} />;
}
