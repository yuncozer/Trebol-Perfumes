import type { Usage } from "@/data/products";

export function SunIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <circle cx="12" cy="12" r="4.2" />
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </g>
    </svg>
  );
}

export function MoonIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" />
      <path d="m17.5 3.2.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z" />
    </svg>
  );
}

export const USAGE_STYLE: Record<Usage, string> = {
  Día: "bg-[#e9b949] text-[#2a1d02]",
  Noche: "bg-[#3b4aa0] text-[#eef0ff]",
};

export function UsageIcon({ usage, className }: { usage: Usage; className?: string }) {
  return usage === "Día" ? <SunIcon className={className} /> : <MoonIcon className={className} />;
}

/** Insignia compacta para tarjetas: círculo de color con ícono + etiqueta. */
export function UsageBadge({ usage }: { usage: Usage }) {
  return (
    <span
      className="flex items-center gap-2 rounded-full bg-background/90 py-1 pl-1 pr-3 text-[10px] uppercase tracking-[0.22em] text-foreground shadow-sm backdrop-blur-sm"
      title={usage === "Día" ? "Ideal para el día" : "Ideal para la noche"}
    >
      <span className={`flex h-6 w-6 items-center justify-center rounded-full ${USAGE_STYLE[usage]}`}>
        <UsageIcon usage={usage} className="h-3.5 w-3.5" />
      </span>
      {usage}
    </span>
  );
}

/** Selector visual grande para el detalle: resalta el momento ideal. */
export function UsageMeter({ usage }: { usage: Usage }) {
  return (
    <div className="mt-8" role="group" aria-label="Momento ideal de uso">
      <p className="mb-3 text-[10px] uppercase tracking-[0.35em] text-moss">Momento ideal</p>
      <div className="grid max-w-sm grid-cols-2 gap-3">
        {(["Día", "Noche"] as Usage[]).map((u) => {
          const active = u === usage;
          return (
            <div
              key={u}
              aria-current={active}
              className={`flex items-center gap-3 border px-4 py-3 transition-opacity ${
                active ? "border-gold/60" : "border-line opacity-35"
              }`}
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  active ? USAGE_STYLE[u] : "bg-white/10 text-moss"
                }`}
              >
                <UsageIcon usage={u} className="h-5 w-5" />
              </span>
              <span className="text-[11px] uppercase tracking-[0.25em] text-foreground">{u}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
