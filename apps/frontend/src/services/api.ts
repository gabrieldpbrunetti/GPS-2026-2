import {
  Category,
  CategoryFormData,
  Modifier,
  ModifierFormData,
  Product,
  ProductFormData,
  TotemCategoryCatalog,
  OrderCreatePayload,
  OrderResponse,
  OrderStatus,
  StoreSettings,
  StoreSettingsUpdate,
} from "../types/product";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

// --- CATEGORIES ---
export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  const res = await fetch(`${BASE_URL}/admin/categories?include_inactive=${includeInactive}`);
  if (!res.ok) throw new Error("Falha ao carregar categorias");
  return res.json();
}

export async function createCategory(data: CategoryFormData): Promise<Category> {
  const res = await fetch(`${BASE_URL}/admin/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao cadastrar categoria");
  }
  return res.json();
}

export async function updateCategory(id: number, data: Partial<CategoryFormData>): Promise<Category> {
  const res = await fetch(`${BASE_URL}/admin/categories/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar categoria");
  }
  return res.json();
}

export async function deactivateCategory(id: number): Promise<Category> {
  const res = await fetch(`${BASE_URL}/admin/categories/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Erro ao desativar categoria");
  return res.json();
}

// --- MODIFIERS ---
export async function fetchModifiers(includeDeleted = false): Promise<Modifier[]> {
  const res = await fetch(`${BASE_URL}/admin/modifiers?include_deleted=${includeDeleted}`);
  if (!res.ok) throw new Error("Falha ao carregar adicionais");
  return res.json();
}

export async function createModifier(data: ModifierFormData): Promise<Modifier> {
  const payload = {
    ...data,
    price: parseFloat(String(data.price)),
  };
  const res = await fetch(`${BASE_URL}/admin/modifiers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao cadastrar adicional");
  }
  return res.json();
}

export async function updateModifier(id: number, data: Partial<ModifierFormData>): Promise<Modifier> {
  const payload: Record<string, unknown> = { ...data };
  if (data.price !== undefined) {
    payload.price = parseFloat(String(data.price));
  }
  const res = await fetch(`${BASE_URL}/admin/modifiers/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar adicional");
  }
  return res.json();
}

export async function toggleModifierAvailability(id: number, isAvailable: boolean): Promise<Modifier> {
  const res = await fetch(`${BASE_URL}/admin/modifiers/${id}/availability`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_available: isAvailable }),
  });
  if (!res.ok) throw new Error("Erro ao alternar disponibilidade do adicional");
  return res.json();
}

export async function deactivateModifier(id: number): Promise<Modifier> {
  const res = await fetch(`${BASE_URL}/admin/modifiers/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Erro ao desativar adicional");
  return res.json();
}

// --- PRODUCTS ---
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
    modifier_ids: data.modifier_ids || [],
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
  const payload: Record<string, unknown> = { ...data };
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

// --- TOTEM ---
export async function fetchTotemCatalog(): Promise<TotemCategoryCatalog[]> {
  const res = await fetch(`${BASE_URL}/totem/catalog`);
  if (!res.ok) {
    throw new Error(`Falha na comunicação com o servidor (${res.status}). Verifique a conexão da API.`);
  }
  return res.json();
}

export async function fetchControlledNotes(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/totem/notes-options`);
  if (!res.ok) {
    return [
      "Sem cebola",
      "Sem picles",
      "Sem tomate",
      "Sem alface",
      "Sem molho",
      "Molho à parte",
      "Ponto bem passado",
    ];
  }
  return res.json();
}

export async function createOrder(payload: OrderCreatePayload): Promise<OrderResponse> {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Não foi possível enviar o pedido. Tente novamente.");
  }
  return res.json();
}

// --- ADMIN ORDERS (KDS) ---
export async function fetchAdminOrders(statuses?: OrderStatus[]): Promise<OrderResponse[]> {
  const query = statuses && statuses.length > 0 ? `?status=${statuses.join(",")}` : "";
  const res = await fetch(`${BASE_URL}/admin/orders${query}`);
  if (!res.ok) throw new Error("Falha ao carregar pedidos");
  return res.json();
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderResponse> {
  const res = await fetch(`${BASE_URL}/admin/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar status do pedido.");
  }
  return res.json();
}

// --- STORE SETTINGS (IDENTITY) ---
export async function fetchPublicSettings(): Promise<StoreSettings> {
  const res = await fetch(`${BASE_URL}/settings/public`);
  if (!res.ok) throw new Error("Falha ao carregar identidade visual");
  return res.json();
}

export async function updateStoreSettings(data: StoreSettingsUpdate): Promise<StoreSettings> {
  const res = await fetch(`${BASE_URL}/admin/settings`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao salvar identidade visual.");
  }
  return res.json();
}
