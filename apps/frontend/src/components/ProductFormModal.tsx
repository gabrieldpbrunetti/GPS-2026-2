import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatCurrency } from "@/lib/utils";
import { Category, Modifier, Product, ProductFormData } from "../types/product";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProductFormData, id?: number) => Promise<void>;
  productToEdit?: Product | null;
  categories: Category[];
  modifiers?: Modifier[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  categories,
  modifiers = [],
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [selectedModifierIds, setSelectedModifierIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setDescription(productToEdit.description || "");
      setBasePrice(String(productToEdit.base_price));
      setImageUrl(productToEdit.image_url || "");
      setIsAvailable(productToEdit.is_available);
      setCategoryId(productToEdit.category_id);
      setSelectedModifierIds((productToEdit.modifiers || []).map((m) => m.id));
    } else {
      setName("");
      setDescription("");
      setBasePrice("");
      setImageUrl("");
      setIsAvailable(true);
      setCategoryId(categories.length > 0 ? categories[0].id : undefined);
      setSelectedModifierIds([]);
    }
    setError(null);
  }, [productToEdit, isOpen, categories]);

  const toggleModifierSelection = (id: number) => {
    setSelectedModifierIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setError("O nome do produto deve ter ao menos 2 caracteres.");
      return;
    }

    const priceNum = parseFloat(basePrice.replace(",", "."));
    if (isNaN(priceNum) || priceNum <= 0) {
      setError("Informe um preço base válido e maior que zero (ex: 25.90).");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(
        {
          name: trimmedName,
          description: description.trim(),
          image_url: imageUrl.trim(),
          base_price: priceNum,
          is_available: isAvailable,
          category_id: categoryId,
          modifier_ids: selectedModifierIds,
        },
        productToEdit?.id
      );
      onClose();
    } catch (err: any) {
      setError(err.message || "Erro ao salvar produto.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-white border-slate-200 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">
            {productToEdit ? "Editar Produto" : "Novo Produto"}
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            {productToEdit
              ? "Altere os dados e adicionais associados ao produto."
              : "Preencha as informações para cadastrar um novo item no cardápio."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-sm rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Nome do Produto <span className="text-rose-600">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: X-Burger Artesanal com Queijo"
              className="border-slate-300 focus-visible:ring-rose-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Preço Base (R$) <span className="text-rose-600">*</span>
              </label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="Ex: 28.50"
                className="border-slate-300 focus-visible:ring-rose-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Categoria
              </label>
              <select
                value={categoryId || ""}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Descrição
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ingredientes e detalhes (opcional)"
              rows={2}
              className="flex w-full rounded-md border border-slate-300 bg-white p-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              URL da Imagem (Opcional)
            </label>
            <Input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://exemplo.com/foto.jpg"
              className="border-slate-300 focus-visible:ring-rose-500"
            />
          </div>

          {modifiers.length > 0 && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Adicionais Associados
              </label>
              <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2 space-y-1.5">
                {modifiers.map((mod) => {
                  const checked = selectedModifierIds.includes(mod.id);
                  return (
                    <label
                      key={mod.id}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-white border border-slate-200 cursor-pointer hover:border-rose-300"
                    >
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleModifierSelection(mod.id)}
                          className="h-4 w-4 accent-rose-600 rounded"
                        />
                        <span className="text-sm font-medium text-slate-800">{mod.name}</span>
                        <span className="text-[11px] text-slate-500">({mod.group_name})</span>
                      </div>
                      <span className="text-xs font-bold text-slate-700">
                        + {formatCurrency(mod.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <p className="text-sm font-semibold text-slate-900">Disponibilidade Inicial</p>
              <p className="text-xs text-slate-500">
                {isAvailable ? "Disponível para venda imediata" : "Esgotado / Indisponível"}
              </p>
            </div>
            <Switch
              checked={isAvailable}
              onCheckedChange={setIsAvailable}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-slate-300 text-slate-700 hover:bg-slate-100"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              {isSubmitting ? "Salvando..." : productToEdit ? "Salvar Alterações" : "Cadastrar Produto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
