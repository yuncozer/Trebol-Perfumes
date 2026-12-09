/**
 * Quita el fondo blanco de una foto de producto (relleno desde los bordes) y la
 * recorta al contenido, para que el perfume “pose” sobre la mesa giratoria.
 * Devuelve un PNG con transparencia (data URL). Se cachea por URL.
 */
const cache = new Map<string, Promise<string>>();

export function cutoutImage(src: string, maxSize = 1600): Promise<string> {
  let p = cache.get(src);
  if (!p) {
    p = run(src, maxSize);
    cache.set(src, p);
    p.catch(() => cache.delete(src));
  }
  return p;
}

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function run(src: string, maxSize: number) {
  const img = await load(src);
  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const d = data.data;

  // “Blanco de fondo”: claro y poco saturado.
  const isBg = (i: number) => {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const mn = Math.min(r, g, b);
    return mn > 232 && Math.max(r, g, b) - mn < 18;
  };

  // Relleno por inundación desde todo el borde.
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (x: number, y: number) => {
    const k = y * w + x;
    if (seen[k]) return;
    if (!isBg(k * 4)) return;
    seen[k] = 1;
    stack.push(k);
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (stack.length) {
    const k = stack.pop()!;
    const x = k % w;
    const y = (k - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // Transparencia + borde suavizado (sin halo blanco).
  for (let k = 0; k < w * h; k++) {
    const i = k * 4;
    if (seen[k]) {
      d[i + 3] = 0;
      continue;
    }
    const x = k % w;
    const y = (k - x) / w;
    const edge =
      (x > 0 && seen[k - 1]) || (x < w - 1 && seen[k + 1]) || (y > 0 && seen[k - w]) || (y < h - 1 && seen[k + w]);
    if (edge) {
      const mn = Math.min(d[i], d[i + 1], d[i + 2]);
      if (mn > 190) d[i + 3] = Math.round(((255 - mn) / 65) * 255);
    }
  }
  ctx.putImageData(data, 0, 0);

  // Recorte al contenido visible.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return canvas.toDataURL("image/png");
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext("2d")!.drawImage(canvas, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}
