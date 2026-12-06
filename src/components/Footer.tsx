import Image from "next/image";
import Link from "next/link";
import { CONTACT } from "@/data/contact";

export function Footer() {
  return (
    <footer className="border-t border-gold/20 bg-black/40">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr] lg:py-16 lg:px-10">
        <div>
          <Image src="/logo-full.png" alt="Trébol Perfumes" width={720} height={629} className="h-auto w-44 sm:w-52" />
          <p className="mt-4 max-w-sm text-sm leading-7 text-moss">
            Perfumería al detal con una curaduría sobria, elegante y pensada para quienes buscan
            dejar una impresión duradera.
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Navegación</p>
          <div className="mt-5 flex flex-col gap-3 text-sm text-moss">
            <Link href="/" className="transition-colors hover:text-gold">Inicio</Link>
            <Link href="/catalogo" className="transition-colors hover:text-gold">Catálogo</Link>
            <Link href="/#experiencia" className="transition-colors hover:text-gold">Experiencia</Link>
            <Link href="/contacto" className="transition-colors hover:text-gold">Contacto</Link>
          </div>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Contacto</p>
          <div className="mt-5 flex flex-col gap-3 text-sm text-moss">
            <a
              href={CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gold"
            >
              WhatsApp · {CONTACT.whatsappLabel}
            </a>
            <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-gold">
              {CONTACT.email}
            </a>
            <p>{CONTACT.city}</p>
            <p>Domicilio gratis en San Cristóbal</p>
            <p>Envíos a nivel nacional · Pago contra entrega</p>
          </div>
        </div>
      </div>
      <div className="border-t border-gold/15 px-6 py-5 text-center text-[11px] uppercase tracking-[0.28em] text-moss">
        © 2026 Trébol Perfumes
      </div>
    </footer>
  );
}
