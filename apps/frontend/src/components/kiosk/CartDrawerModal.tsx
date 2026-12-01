import React from "react";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "../../stores/useCartStore";

interface CartDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToReview?: () => void;
}

export const CartDrawerModal: React.FC<CartDrawerModalProps> = ({
  isOpen,
  onClose,
  onProceedToReview,
}) => {
  const { items, updateQuantity, removeItem, clearCart, getTotalAmount, getTotalItems } =
    useCartStore();

  const totalAmount = getTotalAmount();
  const totalItems = getTotalItems();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col bg-white border-slate-200 rounded-3xl p-6 shadow-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-black text-slate-900 flex items-center">
              <ShoppingBag className="h-5 w-5 mr-2 text-rose-600" />
              Seu Carrinho ({totalItems})
            </DialogTitle>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs font-semibold text-rose-600 hover:underline mr-6"
              >
                Limpar Tudo
              </button>
            )}
          </div>
          <DialogDescription className="text-xs text-slate-500 text-left">
            Revise os itens, adicionais e quantidades selecionadas.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-2 space-y-3 min-h-[180px]">
          {items.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
              <ShoppingBag className="h-10 w-10 text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-700">Seu carrinho está vazio</p>
              <p className="text-xs text-slate-500 mt-1">
                Toque nos produtos do cardápio para personalizar e adicionar ao pedido.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900 leading-tight">
                      {item.product.name}
                    </p>
                    {item.selectedModifiers.length > 0 && (
                      <ul className="text-[11px] text-slate-600 mt-1 space-y-0.5">
                        {item.selectedModifiers.map((m) => (
                          <li key={m.id}>
                            + {m.name} ({formatCurrency(m.price)})
                          </li>
                        ))}
                      </ul>
                    )}
                    {item.controlledNotes.length > 0 && (
                      <p className="text-[11px] text-amber-700 font-medium mt-1">
                        Obs: {item.controlledNotes.join(", ")}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => removeItem(item.cartItemId)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg"
                    aria-label={`Remover ${item.product.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                  <div className="flex items-center space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        item.quantity > 1
                          ? updateQuantity(item.cartItemId, item.quantity - 1)
                          : removeItem(item.cartItemId)
                      }
                      className="h-10 w-10 rounded-xl border-slate-300 bg-white"
                      aria-label="Diminuir"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-black w-6 text-center text-slate-900">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      disabled={item.quantity >= 99}
                      className="h-10 w-10 rounded-xl border-slate-300 bg-white"
                      aria-label="Aumentar"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <span className="text-base font-black text-slate-900">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <DialogFooter className="border-t border-slate-200 pt-4 flex-col sm:flex-col gap-3">
          <div className="flex items-center justify-between w-full">
            <span className="text-sm font-bold text-slate-600">Total do Pedido</span>
            <span className="text-2xl font-black text-slate-900">
              {formatCurrency(totalAmount)}
            </span>
          </div>

          {onProceedToReview && items.length > 0 ? (
            <Button
              type="button"
              onClick={onProceedToReview}
              className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-lg flex items-center justify-center"
            >
              <span>Revisar e Enviar Pedido</span>
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-full h-12 rounded-2xl border-slate-300 font-bold"
            >
              Continuar Consultando
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
