import type { Accord, Notes } from "@/data/products";

/** Familias olfativas con su color (mismos colores que el resto del catálogo). */
export const ACCORD_FAMILIES: { name: string; color: string; keys: string[] }[] = [
  { name: "Cítrico", color: "#d9b44a", keys: ["bergamota", "limón", "limon", "naranja", "mandarina", "toronja", "pomelo", "lima", "yuzu", "cítric", "citric", "petitgrain"] },
  { name: "Afrutado", color: "#c9683f", keys: ["manzana", "pera", "piña", "fresa", "frambuesa", "durazno", "melocotón", "lichi", "grosella", "cereza", "ciruela", "mango", "coco", "fruta", "frutos", "pitahaya", "maracuyá", "sandía", "melón", "higo", "uva", "ruibarbo", "mora", "arándano", "casis", "granada", "papaya", "guayaba"] },
  { name: "Floral", color: "#c46a8a", keys: ["rosa", "jazmín", "jazmin", "flor", "peonía", "lirio", "tuberosa", "violeta", "magnolia", "gardenia", "ylang", "azahar", "madreselva", "orquídea", "geranio", "heliotropo", "fresia", "osmanto", "neroli", "nerolí", "mimosa", "loto", "iris"] },
  { name: "Dulce", color: "#a8744f", keys: ["vainilla", "caramelo", "azúcar", "miel", "praliné", "toffee", "chocolate", "cacao", "malvavisco", "s'mores", "algodón de azúcar", "dulce", "gourmand", "almendra", "pistacho", "nata", "crema", "galleta", "merengue"] },
  { name: "Ámbar", color: "#b9803a", keys: ["ámbar", "ambar", "ambroxan", "ambrofix", "ládano", "labdanum", "tonka", "amberwood", "cashmeran"] },
  { name: "Amaderado", color: "#8a5a33", keys: ["madera", "cedro", "sándalo", "sandalo", "vetiver", "oud", "guayaco", "akigalawood", "cachemira", "abedul", "pino", "ciprés"] },
  { name: "Especiado", color: "#b5532f", keys: ["pimienta", "cardamomo", "canela", "clavo", "nuez moscada", "jengibre", "azafrán", "comino", "especia", "coñac", "ron", "whisky", "tabaco", "anís", "elemí"] },
  { name: "Aromático", color: "#5f8f6a", keys: ["lavanda", "salvia", "romero", "menta", "albahaca", "verde", "té", "hierba", "artemisa", "enebro", "tomillo", "estragón", "hoja"] },
  { name: "Almizcle", color: "#c9b8a3", keys: ["almizcle", "musk", "almizcl"] },
  { name: "Cuero", color: "#6a3f2a", keys: ["cuero", "gamuza", "ante"] },
  { name: "Acuático", color: "#5f9aa8", keys: ["marin", "acuátic", "agua", "sal", "ozón", "océano", "brisa", "mar "] },
  { name: "Resinoso", color: "#7d5b6b", keys: ["incienso", "mirra", "resina", "benjuí", "opopónaco", "copal"] },
  { name: "Terroso", color: "#6b6a3e", keys: ["pachulí", "pachuli", "musgo", "tierra", "café", "raíz"] },
];

export const accordColor = (name: string) =>
  ACCORD_FAMILIES.find((f) => f.name === name)?.color ?? "#9a8f80";

const WEIGHTS: [keyof Notes, number][] = [
  ["top", 1],
  ["heart", 1.2],
  ["base", 1.4],
  ["key", 1.2],
];

/** Estima los acordes principales a partir de las notas (aproximado). */
export function accordsFromNotes(notes: Notes, max = 6): Accord[] {
  const score = new Map<string, number>();
  for (const [tier, w] of WEIGHTS) {
    for (const note of notes[tier] ?? []) {
      // Cada nota cuenta para una sola familia: la de la palabra que aparece primero
      // ("Pimienta rosa" es especiada, no floral).
      const n = ` ${note.toLowerCase()} `;
      let best: { family: string; at: number; len: number } | null = null;
      for (const f of ACCORD_FAMILIES) {
        for (const k of f.keys) {
          const at = n.indexOf(` ${k}`);
          if (at < 0) continue;
          if (!best || at < best.at || (at === best.at && k.length > best.len)) best = { family: f.name, at, len: k.length };
        }
      }
      if (best) score.set(best.family, (score.get(best.family) ?? 0) + w);
    }
  }
  const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, max);
  if (!ranked.length) return [];
  const top = ranked[0][1];
  let prev = 101;
  return ranked.map(([name, s], j) => {
    const strength = Math.max(38, Math.min(Math.round(40 + (60 * s) / top - 2 * j), prev - 3));
    prev = strength;
    return { name, strength, color: accordColor(name) };
  });
}
