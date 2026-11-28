export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  notes: string;
  category: "Mujer" | "Hombre" | "Unisex";
  image: string;
  featured?: boolean;
};

export const products: Product[] = [
  {
    id: "1",
    name: "Vetiver Nocturne",
    brand: "Maison Trébol",
    price: 89,
    notes: "Vetiver, bergamota, ámbar",
    category: "Hombre",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=1200&auto=format&fit=crop",
    featured: true,
  },
  {
    id: "2",
    name: "Jardin d'Or",
    brand: "Maison Trébol",
    price: 95,
    notes: "Jazmín, neroli, almizcle blanco",
    category: "Mujer",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=1200&auto=format&fit=crop",
    featured: true,
  },
  {
    id: "3",
    name: "Bois Serein",
    brand: "Atelier Verde",
    price: 110,
    notes: "Sándalo, cedro, iris",
    category: "Unisex",
    image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=1200&auto=format&fit=crop",
    featured: true,
  },
  {
    id: "4",
    name: "Citrus Alba",
    brand: "Atelier Verde",
    price: 78,
    notes: "Limón, té blanco, almizcle",
    category: "Unisex",
    image: "https://images.unsplash.com/photo-1619994403073-2cec844b8e63?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "5",
    name: "Rose Velours",
    brand: "Maison Trébol",
    price: 102,
    notes: "Rosa damascena, vainilla, pachulí",
    category: "Mujer",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1200&auto=format&fit=crop",
  },
  {
    id: "6",
    name: "Oud Reserve",
    brand: "Noir Collection",
    price: 135,
    notes: "Oud, cuero, especias suaves",
    category: "Hombre",
    image: "https://images.unsplash.com/photo-1563170351-be82bc888aa4?q=80&w=1200&auto=format&fit=crop",
  },
];
