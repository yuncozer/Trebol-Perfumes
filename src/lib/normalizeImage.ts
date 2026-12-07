/**
 * Prepara una foto de producto igual que las del catálogo:
 * fondo blanco, recorta el espacio sobrante y centra el perfume en un lienzo
 * cuadrado de 900×900 ocupando ~80%.
 */
export async function normalizeProductImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);

  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const sctx = src.getContext("2d", { willReadFrequently: true })!;
  sctx.fillStyle = "#fff";
  sctx.fillRect(0, 0, w, h);
  sctx.drawImage(bmp, 0, 0, w, h);

  const img = sctx.getImageData(0, 0, w, h);
  const d = img.data;

  // Si el fondo es gris claro uniforme, lo llevamos a blanco.
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((i) => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3);
  const bg = Math.min(...corners);
  if (bg > 200 && bg < 250 && Math.max(...corners) - bg < 8) {
    const k = 255 / bg;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.min(255, d[i] * k);
      d[i + 1] = Math.min(255, d[i + 1] * k);
      d[i + 2] = Math.min(255, d[i + 2] * k);
    }
    sctx.putImageData(img, 0, 0);
  }

  // Recorte del contenido (todo lo que no sea casi blanco).
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (255 - Math.min(d[i], d[i + 1], d[i + 2]) > 22) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;

  const SIZE = 900;
  const fit = 720 / Math.max(cw, ch);
  const out = document.createElement("canvas");
  out.width = SIZE;
  out.height = SIZE;
  const octx = out.getContext("2d")!;
  octx.fillStyle = "#fff";
  octx.fillRect(0, 0, SIZE, SIZE);
  octx.imageSmoothingQuality = "high";
  const dw = cw * fit;
  const dh = ch * fit;
  octx.drawImage(src, x0, y0, cw, ch, (SIZE - dw) / 2, (SIZE - dh) / 2, dw, dh);

  return new Promise((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo procesar la imagen"))), "image/jpeg", 0.88),
  );
}

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
