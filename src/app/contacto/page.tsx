import Image from "next/image";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { shareMetadata, storeJsonLd } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { CONTACT } from "@/data/contact";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos por WhatsApp o correo. Envíos a nivel nacional, domicilio gratis en San Cristóbal y pago contra entrega.",
  ...shareMetadata({
    title: "Contacto | Trébol Perfumes",
    description: "Escríbenos por WhatsApp o correo. Envíos a nivel nacional, domicilio gratis en San Cristóbal y pago contra entrega.",
    path: "/contacto",
  }),
};

const INFO = [
  { title: "Envíos nacionales", text: "Llegamos a todo el país." },
  { title: "Domicilio gratis", text: "En San Cristóbal, Táchira." },
  { title: "Pago contra entrega", text: "Pagas cuando recibes tu pedido." },
];

export default function ContactoPage() {
  return (
    <div className="min-h-full bg-background">
      <JsonLd data={storeJsonLd()} />
      <Navbar />
      <main className="pt-20">
        <section className="bg-[radial-gradient(ellipse_at_top,rgba(13,82,21,0.28),rgba(8,8,8,0)_68%)]">
          <div className="mx-auto w-full max-w-7xl px-6 pb-12 pt-14 text-center lg:px-10 lg:pb-16 lg:pt-20">
            <Image src="/logo-mark.png" alt="" width={221} height={260} className="mx-auto mb-6 h-14 w-auto" />
            <p className="text-[11px] uppercase tracking-[0.5em] text-gold">Contacto</p>
            <h1 className="mx-auto mt-6 max-w-3xl font-display text-5xl leading-[1] text-foreground sm:text-6xl lg:text-7xl">
              Hablemos de tu próxima fragancia.
            </h1>
            <span className="mx-auto mt-8 block h-px w-16 bg-gold/60" />
            <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-moss">
              Escríbenos y te ayudamos a elegir, resolvemos tus dudas y coordinamos tu pedido.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-6 pb-20 lg:px-10 lg:pb-28">
          <div className="grid gap-px bg-gold/15 md:grid-cols-2">
            <Reveal className="bg-background">
              <a
                href={CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col p-8 transition-colors hover:bg-white/[0.03] sm:p-10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.5L3 21Z" />
                    <path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1.2-1.2-1.8-1-.8.6a3 3 0 0 1-1.5-1.5l.6-.8-1-1.8L9 9.5Z" />
                  </svg>
                </span>
                <p className="mt-6 text-[10px] uppercase tracking-[0.4em] text-gold">WhatsApp</p>
                <p className="mt-3 font-display text-3xl text-foreground">{CONTACT.whatsappLabel}</p>
                <p className="mt-3 text-sm leading-7 text-moss">La forma más rápida de atenderte.</p>
                <span className="mt-8 inline-flex w-fit items-center border border-gold/60 px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-gold transition-colors group-hover:bg-gold group-hover:text-background">
                  Escribir ahora
                </span>
              </a>
            </Reveal>
            <Reveal delay={120} className="bg-background">
              <a
                href={`mailto:${CONTACT.email}`}
                className="group flex h-full flex-col p-8 transition-colors hover:bg-white/[0.03] sm:p-10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <rect x="3" y="5" width="18" height="14" rx="1.5" />
                    <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
                  </svg>
                </span>
                <p className="mt-6 text-[10px] uppercase tracking-[0.4em] text-gold">Correo</p>
                <p className="mt-3 break-all font-display text-2xl text-foreground sm:text-3xl">{CONTACT.email}</p>
                <p className="mt-3 text-sm leading-7 text-moss">Para consultas y pedidos con más detalle.</p>
                <span className="mt-8 inline-flex w-fit items-center border border-gold/60 px-6 py-3 text-[11px] uppercase tracking-[0.3em] text-gold transition-colors group-hover:bg-gold group-hover:text-background">
                  Enviar correo
                </span>
              </a>
            </Reveal>
          </div>

          <Reveal className="mt-16">
            <p className="text-center text-[11px] uppercase tracking-[0.4em] text-gold">Cómo compras con nosotros</p>
            <div className="mt-8 grid gap-px bg-gold/15 sm:grid-cols-3">
              {INFO.map((i, n) => (
                <div key={i.title} className="bg-background p-8">
                  <p className="font-display text-3xl text-gold">0{n + 1}</p>
                  <h2 className="mt-5 text-[12px] uppercase tracking-[0.3em] text-foreground">{i.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-moss">{i.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-center text-sm text-moss">{CONTACT.city}</p>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  );
}
