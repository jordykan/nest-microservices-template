export interface IProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductCategory {
  productId: string;
  categoryId: string;
}
