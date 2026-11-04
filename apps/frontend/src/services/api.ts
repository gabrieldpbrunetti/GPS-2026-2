import { Category, Product, ProductFormData } from "../types/product";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${BASE_URL}/admin/categories`);
  if (!res.ok) throw new Error("Falha ao carregar categorias");
  return res.json();
}

export async function fetchTotemCatalog(): Promise<import("../types/product").TotemCategoryCatalog[]> {
  const res = await fetch(`${BASE_URL}/totem/catalog`);
  if (!res.ok) {
    throw new Error(`Falha na comunicação com o servidor (${res.status}). Verifique a conexão da API.`);
  }
  return res.json();
}

export async function fetchProducts(includeDeleted = false): Promise<Product[]> {
  const res = await fetch(`${BASE_URL}/admin/products?include_deleted=${includeDeleted}`);
  if (!res.ok) throw new Error("Falha ao listar produtos");
  return res.json();
}

export async function createProduct(data: ProductFormData): Promise<Product> {
  const payload = {
    ...data,
    base_price: parseFloat(String(data.base_price)),
    category_id: data.category_id || undefined,
  };
  const res = await fetch(`${BASE_URL}/admin/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || "Erro ao cadastrar produto");
  }
  return res.json();
}

export async function updateProduct(id: number, data: Partial<ProductFormData>): Promise<Product> {
  const payload: Record<string, any> = { ...data };
  if (data.base_price !== undefined) {
    payload.base_price = parseFloat(String(data.base_price));
  }
  const res = await fetch(`${BASE_URL}/admin/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || "Erro ao atualizar produto");
  }
  return res.json();
}

export async function toggleProductAvailability(id: number, isAvailable: boolean): Promise<Product> {
  const res = await fetch(`${BASE_URL}/admin/products/${id}/availability`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_available: isAvailable }),
  });
  if (!res.ok) throw new Error("Erro ao alternar disponibilidade");
  return res.json();
}

export async function deactivateProduct(id: number): Promise<Product> {
  const res = await fetch(`${BASE_URL}/admin/products/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Erro ao desativar produto");
  return res.json();
}
