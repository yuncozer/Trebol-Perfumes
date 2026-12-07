"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LAST_CATALOG_KEY } from "@/lib/catalogUrl";

/** Vuelve al catálogo con la misma selección (filtros/búsqueda) que tenía el usuario. */
export function CatalogBackLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <Link
      href="/catalogo"
      className={className}
      onClick={(e) => {
        let last: string | null = null;
        try {
          last = sessionStorage.getItem(LAST_CATALOG_KEY);
        } catch {}
        if (last && last !== "/catalogo" && !e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          router.push(last);
        }
      }}
    >
      {children}
    </Link>
  );
}
