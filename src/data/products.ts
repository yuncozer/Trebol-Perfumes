export type Gender = "Dama" | "Caballero" | "Unisex";

export type Usage = "Día" | "Noche";

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  gender: Gender;
  usage: Usage;
  image?: string;
  featured?: boolean;
};

export const products: Product[] = [
  { id: "1", brand: "French Avenue", name: "Liquid Brun Limited Edition", price: 100, gender: "Caballero", usage: "Noche", image: "/products/1.jpg", featured: true },
  { id: "2", brand: "Bharara", name: "King", price: 85, gender: "Caballero", usage: "Día", image: "/products/2.jpg", featured: true },
  { id: "3", brand: "Rasasi", name: "Hawas Ice", price: 85, gender: "Caballero", usage: "Día", image: "/products/3.jpg", featured: true },
  { id: "4", brand: "Rasasi", name: "Hawas Malibu", price: 85, gender: "Caballero", usage: "Día", image: "/products/4.jpg" },
  { id: "5", brand: "Dumont", name: "Nitro White Intensely", price: 80, gender: "Caballero", usage: "Noche", image: "/products/5.jpg" },
  { id: "6", brand: "French Avenue", name: "Aether Extrait", price: 80, gender: "Unisex", usage: "Día", image: "/products/6.jpg" },
  { id: "7", brand: "Dumont", name: "Nitro Gold Extrait", price: 75, gender: "Unisex", usage: "Noche", image: "/products/7.jpg" },
  { id: "8", brand: "Dumont", name: "Nitro Red Intensely", price: 75, gender: "Caballero", usage: "Noche", image: "/products/8.jpg" },
  { id: "9", brand: "Rayhaan", name: "Italia", price: 75, gender: "Caballero", usage: "Noche", image: "/products/9.jpg" },
  { id: "10", brand: "French Avenue", name: "Vulcan Feu", price: 70, gender: "Unisex", usage: "Día", image: "/products/10.jpg" },
  { id: "11", brand: "Rasasi", name: "Hawas Kobra", price: 70, gender: "Caballero", usage: "Noche", image: "/products/11.jpg" },
  { id: "12", brand: "Rayhaan", name: "Pacific Aura", price: 70, gender: "Unisex", usage: "Día", image: "/products/12.jpg" },
  { id: "13", brand: "Rasasi", name: "Hawas", price: 70, gender: "Caballero", usage: "Día", image: "/products/13.jpg" },
  { id: "14", brand: "Armaf", name: "Odyssey Nexus", price: 65, gender: "Unisex", usage: "Noche", image: "/products/14.jpg" },
  { id: "15", brand: "Armaf", name: "Yum Yum", price: 65, gender: "Dama", usage: "Día", image: "/products/15.jpg" },
  { id: "16", brand: "Rayhaan", name: "Tropical Vibe", price: 65, gender: "Unisex", usage: "Día", image: "/products/16.jpg" },
  { id: "17", brand: "Armaf", name: "Dunescape", price: 65, gender: "Unisex", usage: "Noche", image: "/products/17.jpg" },
  { id: "18", brand: "Lattafa", name: "Khamrah Qahwa", price: 65, gender: "Unisex", usage: "Noche", image: "/products/18.jpg" },
  { id: "19", brand: "Bharara", name: "Rome Lucky", price: 65, gender: "Caballero", usage: "Noche", image: "/products/19.jpg" },
  { id: "20", brand: "Bharara", name: "Rome Paradox", price: 65, gender: "Caballero", usage: "Noche", image: "/products/20.jpg" },
  { id: "21", brand: "Bharara", name: "Rome Pour Homme", price: 55, gender: "Caballero", usage: "Día", image: "/products/21.jpg" },
  { id: "22", brand: "Bharara", name: "Rome Imagine", price: 55, gender: "Caballero", usage: "Día", image: "/products/22.jpg" },
  { id: "23", brand: "Afnan", name: "9 AM Dive", price: 55, gender: "Unisex", usage: "Día", image: "/products/23.jpg" },
  { id: "24", brand: "Armaf", name: "Odyssey Mandarin Sky", price: 55, gender: "Caballero", usage: "Día", image: "/products/24.jpg" },
  { id: "25", brand: "Armaf", name: "Odyssey Marshmallow", price: 55, gender: "Dama", usage: "Noche", image: "/products/25.jpg" },
  { id: "26", brand: "Afnan", name: "9 PM Pour Femme", price: 55, gender: "Dama", usage: "Noche", image: "/products/26.jpg" },
  { id: "27", brand: "Lattafa", name: "Fakhar Platin", price: 50, gender: "Caballero", usage: "Día", image: "/products/27.jpg" },
  { id: "28", brand: "Lattafa", name: "Asad Bourbon", price: 50, gender: "Caballero", usage: "Noche", image: "/products/28.jpg" },
  { id: "29", brand: "Maison Alhambra", name: "Salvo", price: 50, gender: "Caballero", usage: "Día", image: "/products/29.jpg" },
  { id: "30", brand: "Emper", name: "Stallion 53", price: 45, gender: "Unisex", usage: "Noche", image: "/products/30.jpg" },
  { id: "31", brand: "Lattafa", name: "Qimmah (Green)", price: 45, gender: "Caballero", usage: "Día", image: "/products/31.jpg" },
  { id: "32", brand: "Maison Alhambra", name: "The Chant", price: 40, gender: "Dama", usage: "Día", image: "/products/32.jpg" },
];
