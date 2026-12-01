import React, { useState, useEffect } from "react";
import { Minus, Plus, UtensilsCrossed, Ban, Check, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { TotemModifier, TotemProduct } from "../../types/product";

interface ProductCustomizerModalProps {
  product: TotemProduct | null;
  isOpen: boolean;
  onClose: () => void;
  controlledNotesOptions: string[];
  onConfirmAdd: (
    product: TotemProduct,
    modifiers: TotemModifier[],
    notes: string[],
    quantity: number
  ) => boolean;
}

export const ProductCustomizerModal: React.FC<ProductCustomizerModalProps> = ({
  product,
  isOpen,
  onClose,
  controlledNotesOptions,
  onConfirmAdd,
}) => {
  const [selectedModifierIds, setSelectedModifierIds] = useState<number[]>([]);
  const [selectedNotes, setSelectedNotes] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedModifierIds([]);
      setSelectedNotes([]);
      setQuantity(1);
      setErrorMsg(null);
    }
  }, [isOpen, product]);

  if (!product) return null;

  const toggleModifier = (mod: TotemModifier) => {
    if (!mod.is_available) return;
    setSelectedModifierIds((prev) =>
      prev.includes(mod.id) ? prev.filter((id) => id !== mod.id) : [...prev, mod.id]
    );
  };

  const toggleNote = (note: string) => {
    setSelectedNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
  };

  const chosenModifiers = product.modifiers.filter((m) =>
    selectedModifierIds.includes(m.id)
  );
  const basePrice = parseFloat(String(product.base_price));
  const modifiersSum = chosenModifiers.reduce(
    (sum, m) => sum + parseFloat(String(m.price)),
    0
  );
  const totalItemPrice = (basePrice + modifiersSum) * quantity;

  const handleConfirm = () => {
    setErrorMsg(null);
    const ok = onConfirmAdd(product, chosenModifiers, selectedNotes, quantity);
    if (ok) {
      onClose();
    } else {
      setErrorMsg("Não foi possível adicionar o item. Verifique disponibilidade e quantidade.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-white border-slate-200 rounded-3xl p-0 shadow-2xl">
        <div className="relative h-44 w-full bg-slate-100 shrink-0">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-rose-50 text-rose-300">
              <UtensilsCrossed className="h-14 w-14" />
            </div>
          )}
        </div>

        <div className="p-5 space-y-4">
          <DialogHeader>
            <div className="flex items-start justify-between gap-2">
              <DialogTitle className="text-xl font-black text-slate-900 text-left">
                {product.name}
              </DialogTitle>
              <span className="text-lg font-black text-rose-600 shrink-0">
                {formatCurrency(product.base_price)}
              </span>
            </div>
            <DialogDescription className="text-slate-600 text-xs text-left pt-1">
              {product.description || "Item preparado com ingredientes selecionados."}
            </DialogDescription>
          </DialogHeader>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Adicionais */}
          {product.modifiers.length > 0 && (
            <div className="border-t border-slate-200 pt-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Escolha seus adicionais
              </p>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {product.modifiers.map((mod) => {
                  const isSelected = selectedModifierIds.includes(mod.id);
                  return (
                    <button
                      type="button"
                      key={mod.id}
                      disabled={!mod.is_available}
                      onClick={() => toggleModifier(mod)}
                      className={`w-full min-h-[48px] flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                        !mod.is_available
                          ? "bg-slate-100 border-slate-200 text-slate-400 opacity-70 cursor-not-allowed"
                          : isSelected
                          ? "bg-rose-50 border-rose-500 text-slate-900 shadow-sm"
                          : "bg-white border-slate-200 text-slate-800 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <div
                          className={`h-5 w-5 rounded-md flex items-center justify-center border ${
                            isSelected
                              ? "bg-rose-600 border-rose-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-tight">{mod.name}</p>
                          <p className="text-[11px] text-slate-500">{mod.group_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold">+ {formatCurrency(mod.price)}</span>
                        {!mod.is_available && (
                          <Badge variant="unavailable" className="text-[10px]">
                            <Ban className="h-2.5 w-2.5 mr-1" />
                            Esgotado
                          </Badge>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Observações controladas */}
          <div className="border-t border-slate-200 pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Observações (Opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {controlledNotesOptions.map((note) => {
                const active = selectedNotes.includes(note);
                return (
                  <button
                    type="button"
                    key={note}
                    onClick={() => toggleNote(note)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      active
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {note}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantidade + Confirmar */}
          <DialogFooter className="border-t border-slate-200 pt-4 flex-col sm:flex-col gap-3">
            <div className="flex items-center justify-between w-full">
              <span className="text-sm font-bold text-slate-700">Quantidade</span>
              <div className="flex items-center space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="h-12 w-12 rounded-2xl border-slate-300"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="h-5 w-5" />
                </Button>
                <span className="text-lg font-black w-8 text-center text-slate-900">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  disabled={quantity >= 99}
                  className="h-12 w-12 rounded-2xl border-slate-300"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleConfirm}
              className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-lg"
            >
              Adicionar ao Carrinho • {formatCurrency(totalItemPrice)}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
