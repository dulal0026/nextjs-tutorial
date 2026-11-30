import type { AdminProduct } from "@/types/admin-product";

export const adminProducts: AdminProduct[] = [
  {
    id: 1,
    name: "Mango Tree",
    category: "Fruit",
    description: "High-quality mango tree.",
    price: 450,
    stock: 25,
    isActive: true,
  },
  {
    id: 2,
    name: "Rose Plant",
    category: "Flower",
    description: "Beautiful red rose plant.",
    price: 250,
    stock: 40,
    isActive: true,
  },
  {
    id: 3,
    name: "Money Plant",
    category: "Indoor",
    description: "Decorative indoor money plant.",
    price: 180,
    stock: 15,
    isActive: true,
  },
  {
    id: 4,
    name: "Aloe Vera",
    category: "Medicinal",
    description: "Natural medicinal aloe vera plant.",
    price: 150,
    stock: 0,
    isActive: false,
  },
  {
    id: 5,
    name: "Guava Tree",
    category: "Fruit",
    description: "Fresh fruit-producing guava tree.",
    price: 350,
    stock: 18,
    isActive: true,
  },
];