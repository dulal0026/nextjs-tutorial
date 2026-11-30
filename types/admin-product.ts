export interface AdminProduct {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  isActive: boolean;
}

export type CreateProductInput = Omit<AdminProduct, "id">