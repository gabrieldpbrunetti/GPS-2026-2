export interface Category {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
}

export interface CategoryFormData {
  name: string;
  description: string;
  icon: string;
  display_order: number;
  is_active: boolean;
}

export interface Modifier {
  id: number;
  name: string;
  group_name: string;
  price: number | string;
  is_available: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface ModifierFormData {
  name: string;
  group_name: string;
  price: number | string;
  is_available: boolean;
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
  modifiers: Modifier[];
}

export interface ProductFormData {
  name: string;
  description: string;
  image_url: string;
  base_price: number | string;
  is_available: boolean;
  category_id?: number;
  modifier_ids?: number[];
}

export interface TotemModifier {
  id: number;
  name: string;
  group_name: string;
  price: number | string;
  is_available: boolean;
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
  modifiers: TotemModifier[];
}

export interface TotemCategoryCatalog {
  id: number;
  name: string;
  icon: string | null;
  display_order: number;
  products: TotemProduct[];
}

export type OrderStatus =
  | "RECEIVED"
  | "IN_PREPARATION"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentMethod = "COUNTER" | "PIX_SIMULATED" | "CARD_SIMULATED";

export interface OrderItemCreatePayload {
  product_id: number;
  quantity: number;
  modifier_ids: number[];
  controlled_notes: string[];
}

export interface OrderCreatePayload {
  customer_name?: string;
  payment_method: PaymentMethod;
  idempotency_key: string;
  notes?: string;
  items: OrderItemCreatePayload[];
}

export interface OrderItemModifierResponse {
  id: string;
  modifier_id: number;
  modifier_name: string;
  extra_price: number | string;
}

export interface OrderItemResponse {
  id: string;
  product_id: number;
  product_name: string;
  unit_price: number | string;
  quantity: number;
  subtotal: number | string;
  controlled_notes: string | null;
  modifiers: OrderItemModifierResponse[];
}

export interface OrderResponse {
  id: string;
  order_number: number;
  customer_name: string | null;
  status: OrderStatus;
  payment_method: PaymentMethod;
  total_amount: number | string;
  idempotency_key: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItemResponse[];
}

export interface StoreSettings {
  id: number;
  store_name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  updated_at: string;
}

export interface StoreSettingsUpdate {
  store_name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
}
