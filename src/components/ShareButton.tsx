"use client";

import { useState } from "react";

/** Comparte la URL actual (menú nativo en móvil; copia el enlace en escritorio). */
export function ShareButton({ title, label = "Compartir", className = "" }: { title: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copia este enlace:", url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={share}
      aria-live="polite"
      className={`inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] transition-colors ${
        copied ? "text-gold" : "text-moss hover:text-gold"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {copied ? (
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        ) : (
          <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
        )}
      </svg>
      {copied ? "Enlace copiado" : label}
    </button>
  );
}
