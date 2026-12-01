import { create } from "zustand";
import { TotemModifier, TotemProduct } from "../types/product";

export interface CartItem {
  cartItemId: string;
  product: TotemProduct;
  selectedModifiers: TotemModifier[];
  controlledNotes: string[];
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface CartState {
  items: CartItem[];
  lastError: string | null;
  addItem: (
    product: TotemProduct,
    modifiers: TotemModifier[],
    controlledNotes: string[],
    quantity: number
  ) => boolean;
  updateQuantity: (cartItemId: string, newQuantity: number) => boolean;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  clearError: () => void;
  getTotalItems: () => number;
  getTotalAmount: () => number;
}

function buildCartItemId(
  productId: number,
  modifiers: TotemModifier[],
  notes: string[]
): string {
  const modIds = modifiers.map((m) => m.id).sort((a, b) => a - b).join(",");
  const sortedNotes = [...notes].sort().join("|");
  return `${productId}::[${modIds}]::[${sortedNotes}]`;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  lastError: null,

  addItem: (product, modifiers, controlledNotes, quantity) => {
    if (!product.is_available) {
      set({ lastError: `O produto "${product.name}" está indisponível.` });
      return false;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      set({ lastError: "A quantidade deve ser entre 1 e 99." });
      return false;
    }

    const unavailableMod = modifiers.find((m) => !m.is_available);
    if (unavailableMod) {
      set({ lastError: `O adicional "${unavailableMod.name}" está esgotado.` });
      return false;
    }

    const basePrice = parseFloat(String(product.base_price));
    const modifiersPrice = modifiers.reduce(
      (sum, m) => sum + parseFloat(String(m.price)),
      0
    );
    const unitPrice = Math.round((basePrice + modifiersPrice) * 100) / 100;
    const cartItemId = buildCartItemId(product.id, modifiers, controlledNotes);

    set((state) => {
      const existing = state.items.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        const nextQty = Math.min(99, existing.quantity + quantity);
        return {
          lastError: null,
          items: state.items.map((i) =>
            i.cartItemId === cartItemId
              ? {
                  ...i,
                  quantity: nextQty,
                  subtotal: Math.round(unitPrice * nextQty * 100) / 100,
                }
              : i
          ),
        };
      }

      return {
        lastError: null,
        items: [
          ...state.items,
          {
            cartItemId,
            product,
            selectedModifiers: modifiers,
            controlledNotes,
            quantity,
            unitPrice,
            subtotal: Math.round(unitPrice * quantity * 100) / 100,
          },
        ],
      };
    });

    return true;
  },

  updateQuantity: (cartItemId, newQuantity) => {
    if (!Number.isInteger(newQuantity) || newQuantity < 1 || newQuantity > 99) {
      set({ lastError: "Quantidade inválida. Escolha entre 1 e 99 unidades." });
      return false;
    }

    set((state) => ({
      lastError: null,
      items: state.items.map((item) =>
        item.cartItemId === cartItemId
          ? {
              ...item,
              quantity: newQuantity,
              subtotal: Math.round(item.unitPrice * newQuantity * 100) / 100,
            }
          : item
      ),
    }));
    return true;
  },

  removeItem: (cartItemId) => {
    set((state) => ({
      lastError: null,
      items: state.items.filter((i) => i.cartItemId !== cartItemId),
    }));
  },

  clearCart: () => {
    set({ items: [], lastError: null });
  },

  clearError: () => {
    set({ lastError: null });
  },

  getTotalItems: () => {
    return get().items.reduce((acc, item) => acc + item.quantity, 0);
  },

  getTotalAmount: () => {
    const total = get().items.reduce((acc, item) => acc + item.subtotal, 0);
    return Math.round(total * 100) / 100;
  },
}));
