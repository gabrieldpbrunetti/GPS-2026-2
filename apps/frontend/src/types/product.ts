export interface Category {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  base_price: number | string;
  is_available: boolean;
  is_deleted: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  image_url: string;
  base_price: number | string;
  is_available: boolean;
  category_id?: number;
}

export interface TotemProduct {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  base_price: number | string;
  is_available: boolean;
  display_order: number;
}

export interface TotemCategoryCatalog {
  id: number;
  name: string;
  icon: string | null;
  display_order: number;
  products: TotemProduct[];
}
