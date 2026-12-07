import Image from "next/image";

/** Estado vacío elegante cuando un perfume aún no tiene foto. */
export function ProductPlaceholder({
  brand,
  name,
  size = "card",
}: {
  brand: string;
  name: string;
  size?: "card" | "large" | "thumb";
}) {
  if (size === "thumb") {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#f3efe7]">
        <Image src="/logo-mark.png" alt="" width={221} height={260} className="h-8 w-auto opacity-25" />
      </div>
    );
  }
  const large = size === "large";
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#f3efe7]">
      <Image
        src="/logo-mark.png"
        alt=""
        width={221}
        height={260}
        aria-hidden
        className={`pointer-events-none absolute w-auto opacity-[0.07] ${large ? "h-[70%]" : "h-[62%]"}`}
      />
      <div className={`relative flex flex-col items-center text-center ${large ? "gap-5 px-10" : "gap-3 px-5"}`}>
        <span className={`h-px bg-[#b98d43]/60 ${large ? "w-12" : "w-8"}`} />
        <p className={`uppercase text-[#8a6a33] ${large ? "text-[11px] tracking-[0.45em]" : "text-[9px] tracking-[0.38em]"}`}>
          {brand}
        </p>
        <p className={`font-display leading-tight text-[#2b2418] ${large ? "text-4xl sm:text-5xl" : "text-xl sm:text-2xl"}`}>
          {name}
        </p>
        <span className={`h-px bg-[#b98d43]/60 ${large ? "w-12" : "w-8"}`} />
        <p className={`uppercase text-[#8a7d68] ${large ? "mt-2 text-[10px] tracking-[0.35em]" : "text-[8px] tracking-[0.3em]"}`}>
          Fotografía próximamente
        </p>
      </div>
    </div>
  );
}

/** Insignia de agotado, sobria y premium. */
export function SoldOutBadge({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 border border-[#2b2418]/15 bg-[#0b0b0b]/90 text-[#e8e2d8] backdrop-blur-sm ${
        large ? "px-4 py-2 text-[10px] tracking-[0.35em]" : "px-3 py-1.5 text-[9px] tracking-[0.3em]"
      } uppercase`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#9a8f80]" aria-hidden />
      Agotado
    </span>
  );
}
