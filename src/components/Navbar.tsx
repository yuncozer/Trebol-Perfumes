import Link from "next/link";

const links = [
  { href: "#coleccion", label: "Colección" },
  { href: "#experiencia", label: "Experiencia" },
  { href: "/catalogo", label: "Catálogo" },
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-background/75 backdrop-blur-md">
      <nav className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="font-display text-3xl font-semibold tracking-[0.02em] text-foreground">
            Trébol
          </span>
          <span className="text-[11px] uppercase tracking-[0.35em] text-moss transition-colors group-hover:text-gold">
            Perfumes
          </span>
        </Link>
        <div className="hidden items-center gap-10 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[12px] uppercase tracking-[0.28em] text-moss transition-colors duration-300 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <Link
          href="/catalogo"
          className="border border-line px-5 py-2.5 text-[11px] uppercase tracking-[0.3em] text-foreground transition-all duration-300 hover:border-gold hover:text-gold"
        >
          Explorar
        </Link>
      </nav>
    </header>
  );
}
