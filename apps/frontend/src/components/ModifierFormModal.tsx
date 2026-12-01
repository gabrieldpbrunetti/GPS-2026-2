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
import { Modifier, ModifierFormData } from "../types/product";

interface ModifierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ModifierFormData, id?: number) => Promise<void>;
  modifierToEdit?: Modifier | null;
}

export const ModifierFormModal: React.FC<ModifierFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  modifierToEdit,
}) => {
  const [name, setName] = useState("");
  const [groupName, setGroupName] = useState("Adicionais");
  const [price, setPrice] = useState("0.00");
  const [isAvailable, setIsAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (modifierToEdit) {
      setName(modifierToEdit.name);
      setGroupName(modifierToEdit.group_name);
      setPrice(String(modifierToEdit.price));
      setIsAvailable(modifierToEdit.is_available);
    } else {
      setName("");
      setGroupName("Adicionais");
      setPrice("0.00");
      setIsAvailable(true);
    }
    setError(null);
  }, [modifierToEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedName = name.trim();
    const trimmedGroup = groupName.trim();
    if (trimmedName.length < 2) {
      setError("O nome do adicional deve ter ao menos 2 caracteres.");
      return;
    }
    if (trimmedGroup.length < 2) {
      setError("O grupo deve ter ao menos 2 caracteres.");
      return;
    }
    const priceNum = parseFloat(price.replace(",", "."));
    if (isNaN(priceNum) || priceNum < 0) {
      setError("Informe um preço válido (maior ou igual a zero).");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(
        {
          name: trimmedName,
          group_name: trimmedGroup,
          price: priceNum,
          is_available: isAvailable,
        },
        modifierToEdit?.id
      );
      onClose();
    } catch (err: any) {
      setError(err.message || "Erro ao salvar adicional.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md bg-white border-slate-200 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">
            {modifierToEdit ? "Editar Adicional" : "Novo Adicional"}
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            Adicionais podem ser associados aos produtos no cadastro/edição.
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
              Nome do Adicional <span className="text-rose-600">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Bacon Crocante Extra"
              className="border-slate-300 focus-visible:ring-rose-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Grupo <span className="text-rose-600">*</span>
              </label>
              <Input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Ex: Adicionais, Molhos"
                className="border-slate-300 focus-visible:ring-rose-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Preço Extra (R$) <span className="text-rose-600">*</span>
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="border-slate-300 focus-visible:ring-rose-500"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <p className="text-sm font-semibold text-slate-900">Disponibilidade</p>
              <p className="text-xs text-slate-500">
                {isAvailable ? "Disponível para seleção" : "Esgotado / Indisponível"}
              </p>
            </div>
            <Switch checked={isAvailable} onCheckedChange={setIsAvailable} />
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
              {isSubmitting ? "Salvando..." : modifierToEdit ? "Salvar Alterações" : "Cadastrar Adicional"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
