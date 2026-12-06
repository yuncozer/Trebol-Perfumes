export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  image?: string;
  featured?: boolean;
};

export const products: Product[] = [
  { id: "1", brand: "French Avenue", name: "Liquid Brun Limited Edition", price: 100, featured: true },
  { id: "2", brand: "Bharara", name: "King", price: 85, featured: true },
  { id: "3", brand: "Rasasi", name: "Hawas Ice", price: 85, featured: true },
  { id: "4", brand: "Rasasi", name: "Hawas Malibu", price: 85 },
  { id: "5", brand: "Dumont", name: "Nitro White Intensely", price: 80 },
  { id: "6", brand: "French Avenue", name: "Aether Extrait", price: 80 },
  { id: "7", brand: "Dumont", name: "Nitro Gold Extrait", price: 75 },
  { id: "8", brand: "Dumont", name: "Nitro Red Intensely", price: 75 },
  { id: "9", brand: "Rayhaan", name: "Italia", price: 75 },
  { id: "10", brand: "French Avenue", name: "Vulcan Feu", price: 70 },
  { id: "11", brand: "Rasasi", name: "Hawas Kobra", price: 70 },
  { id: "12", brand: "Rayhaan", name: "Pacific Aura", price: 70 },
  { id: "13", brand: "Rasasi", name: "Hawas", price: 70 },
  { id: "14", brand: "Armaf", name: "Odyssey Nexus", price: 65 },
  { id: "15", brand: "Armaf", name: "Yum Yum", price: 65 },
  { id: "16", brand: "Rayhaan", name: "Tropical Vibe", price: 65 },
  { id: "17", brand: "Armaf", name: "Dunescape", price: 65 },
  { id: "18", brand: "Lattafa", name: "Khamrah Qahwa", price: 65 },
  { id: "19", brand: "Bharara", name: "Rome Lucky", price: 65 },
  { id: "20", brand: "Bharara", name: "Rome Paradox", price: 65 },
  { id: "21", brand: "Bharara", name: "Rome Pour Homme", price: 55 },
  { id: "22", brand: "Bharara", name: "Rome Imagine", price: 55 },
  { id: "23", brand: "Afnan", name: "9 AM Dive", price: 55 },
  { id: "24", brand: "Armaf", name: "Odyssey Mandarin Sky", price: 55 },
  { id: "25", brand: "Armaf", name: "Odyssey Marshmallow", price: 55 },
  { id: "26", brand: "Afnan", name: "9 PM Pour Femme", price: 55 },
  { id: "27", brand: "Lattafa", name: "Fakhar Platin", price: 50 },
  { id: "28", brand: "Lattafa", name: "Asad Bourbon", price: 50 },
  { id: "29", brand: "Maison Alhambra", name: "Salvo", price: 50 },
  { id: "30", brand: "Emper", name: "Stallion 53", price: 45 },
  { id: "31", brand: "Lattafa", name: "Qimmah (Green)", price: 45 },
  { id: "32", brand: "Maison Alhambra", name: "The Chant", price: 40 },
];
