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
    image: "https://images.pexels.com/photos/3640668/pexels-photo-3640668.jpeg?auto=compress&cs=tinysrgb&w=1200",
    featured: true,
  },
  {
    id: "2",
    name: "Jardin d'Or",
    brand: "Maison Trébol",
    price: 95,
    notes: "Jazmín, neroli, almizcle blanco",
    category: "Mujer",
    image: "https://images.pexels.com/photos/4110337/pexels-photo-4110337.jpeg?auto=compress&cs=tinysrgb&w=1200",
    featured: true,
  },
  {
    id: "3",
    name: "Bois Serein",
    brand: "Atelier Verde",
    price: 110,
    notes: "Sándalo, cedro, iris",
    category: "Unisex",
    image: "https://images.pexels.com/photos/3910071/pexels-photo-3910071.jpeg?auto=compress&cs=tinysrgb&w=1200",
    featured: true,
  },
  {
    id: "4",
    name: "Citrus Alba",
    brand: "Atelier Verde",
    price: 78,
    notes: "Limón, té blanco, almizcle",
    category: "Unisex",
    image: "https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: "5",
    name: "Rose Velours",
    brand: "Maison Trébol",
    price: 102,
    notes: "Rosa damascena, vainilla, pachulí",
    category: "Mujer",
    image: "https://images.pexels.com/photos/1961795/pexels-photo-1961795.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: "6",
    name: "Oud Reserve",
    brand: "Noir Collection",
    price: 135,
    notes: "Oud, cuero, especias suaves",
    category: "Hombre",
    image: "https://images.pexels.com/photos/3059609/pexels-photo-3059609.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
];
