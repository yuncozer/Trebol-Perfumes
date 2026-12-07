import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="min-h-full bg-background">
      <Navbar />
      <main className="flex min-h-[70vh] items-center justify-center px-6 pb-20 pt-36 text-center">
        <div className="max-w-xl">
          <Image src="/logo-mark.png" alt="" width={221} height={260} className="mx-auto h-14 w-auto opacity-80" />
          <p className="mt-8 text-[11px] uppercase tracking-[0.5em] text-gold">Error 404</p>
          <h1 className="mt-6 font-display text-4xl leading-tight text-foreground sm:text-5xl">
            Esta fragancia se nos escapó.
          </h1>
          <p className="mx-auto mt-6 max-w-md text-base leading-8 text-moss">
            La página que buscas no existe o el perfume ya no está en el catálogo. Descubre el resto de la colección.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/catalogo"
              className="bg-gold px-8 py-4 text-[11px] font-medium uppercase tracking-[0.3em] text-black transition-colors hover:bg-[#d4b882]"
            >
              Ver catálogo
            </Link>
            <Link
              href="/"
              className="border border-line px-8 py-4 text-[11px] uppercase tracking-[0.3em] text-foreground transition-colors hover:border-gold hover:text-gold"
            >
              Ir al inicio
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
