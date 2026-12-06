import { useEffect, useState } from "react";

/** Mantiene el elemento montado `ms` milisegundos tras cerrarse para animar la salida. */
export function useExit(open: boolean, ms = 280) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, ms]);
  return { mounted: mounted || open, closing: mounted && !open };
}
