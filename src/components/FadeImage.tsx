"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/** Imagen con skeleton shimmer mientras carga y fundido de entrada (el padre debe ser `relative`). */
export function FadeImage({ className = "", ...props }: ImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (ref.current?.complete) setLoaded(true);
  }, []);

  return (
    <>
      <span
        aria-hidden
        className={`skeleton-light pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          loaded ? "opacity-0 [animation:none]" : "opacity-100"
        }`}
      />
      <Image
        ref={ref}
        {...props}
        onLoad={() => setLoaded(true)}
        className={`${className} transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
