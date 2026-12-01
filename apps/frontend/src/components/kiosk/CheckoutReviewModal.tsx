import React, { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  Send,
  CreditCard,
  QrCode,
  Store,
  RotateCw,
} from "lucide-react";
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
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "../../stores/useCartStore";
import { createOrder } from "../../services/api";
import { OrderResponse, PaymentMethod } from "../../types/product";

interface CheckoutReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToCart: () => void;
}

export const CheckoutReviewModal: React.FC<CheckoutReviewModalProps> = ({
  isOpen,
  onClose,
  onBackToCart,
}) => {
  const { items, getTotalAmount, clearCart } = useCartStore();
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COUNTER");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(null);
  const [countdown, setCountdown] = useState(15);

  // Chave única de idempotência por tentativa de checkout (evita duplicação em duplo clique/retry)
  const idempotencyKeyRef = useRef<string>("");

  useEffect(() => {
    if (isOpen && !confirmedOrder) {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `totem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }
      setErrorMsg(null);
    }
  }, [isOpen, confirmedOrder]);

  // Timer de 15s após confirmação para limpar a sessão do totem
  useEffect(() => {
    if (!confirmedOrder) return;
    setCountdown(15);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinishSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmedOrder]);

  const handleFinishSession = () => {
    setConfirmedOrder(null);
    setCustomerName("");
    setPaymentMethod("COUNTER");
    setErrorMsg(null);
    idempotencyKeyRef.current = "";
    clearCart();
    onClose();
  };

  const handleSubmitOrder = async () => {
    if (isSubmitting || items.length === 0) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await createOrder({
        customer_name: customerName.trim() || undefined,
        payment_method: paymentMethod,
        idempotency_key: idempotencyKeyRef.current,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          modifier_ids: item.selectedModifiers.map((m) => m.id),
          controlled_notes: item.controlledNotes,
        })),
      });
      // Limpa o carrinho imediatamente após confirmação bem-sucedida
      clearCart();
      setConfirmedOrder(response);
    } catch (err: any) {
      setErrorMsg(err.message || "Falha ao enviar pedido. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalAmount = getTotalAmount();

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          if (confirmedOrder) {
            handleFinishSession();
          } else {
            onClose();
          }
        }
      }}
    >
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-white border-slate-200 rounded-3xl p-6 shadow-2xl">
        {confirmedOrder ? (
          /* TELA DE CONFIRMAÇÃO COM IDENTIFICADOR ÚNICO */
          <div className="text-center space-y-5 py-3">
            <div className="h-20 w-20 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
              <CheckCircle2 className="h-12 w-12" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Pedido Confirmado!
              </p>
              <h2 className="text-4xl font-black text-slate-900 mt-1">
                #{confirmedOrder.order_number}
              </h2>
              {confirmedOrder.customer_name && (
                <p className="text-sm font-semibold text-slate-700 mt-1">
                  Cliente: {confirmedOrder.customer_name}
                </p>
              )}
              <p className="text-xs text-slate-400 font-mono mt-1">
                ID: {confirmedOrder.id.slice(0, 8)}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-2">
                <span>Resumo do Pedido</span>
                <span>{formatCurrency(confirmedOrder.total_amount)}</span>
              </div>
              {confirmedOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between text-slate-600">
                  <span>
                    {item.quantity}x {item.product_name}
                  </span>
                  <span className="font-semibold">{formatCurrency(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Sessão será encerrada automaticamente em{" "}
                <strong className="text-rose-600">{countdown}s</strong> para o próximo cliente.
              </p>
              <Button
                type="button"
                onClick={handleFinishSession}
                className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-lg"
              >
                Novo Pedido
              </Button>
            </div>
          </div>
        ) : (
          /* TELA DE REVISÃO E ENVIO */
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-slate-900">
                Revisar e Confirmar Pedido
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 text-left">
                Confira todos os itens antes de enviar para a cozinha.
              </DialogDescription>
            </DialogHeader>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 shrink-0" />
                {errorMsg}
              </div>
            )}

            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>
                      {item.quantity}x {item.product.name}
                    </span>
                    <span>{formatCurrency(item.subtotal)}</span>
                  </div>
                  {item.selectedModifiers.length > 0 && (
                    <p className="text-slate-600">
                      Adicionais: {item.selectedModifiers.map((m) => m.name).join(", ")}
                    </p>
                  )}
                  {item.controlledNotes.length > 0 && (
                    <p className="text-amber-700">
                      Obs: {item.controlledNotes.join(", ")}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Seu Primeiro Nome (Opcional)
                </label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: Maria (para chamada no balcão)"
                  maxLength={60}
                  className="h-11 rounded-xl border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Forma de Pagamento (Simulado)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "COUNTER" as PaymentMethod, label: "No Balcão", icon: Store },
                    { id: "PIX_SIMULATED" as PaymentMethod, label: "Pix", icon: QrCode },
                    { id: "CARD_SIMULATED" as PaymentMethod, label: "Cartão", icon: CreditCard },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 min-h-[56px] transition-all ${
                          active
                            ? "bg-rose-50 border-rose-600 text-rose-700"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <DialogFooter className="border-t border-slate-200 pt-4 flex-col sm:flex-col gap-2.5">
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-bold text-slate-600">Total a Pagar</span>
                <span className="text-2xl font-black text-slate-900">
                  {formatCurrency(totalAmount)}
                </span>
              </div>

              <Button
                type="button"
                disabled={isSubmitting || items.length === 0}
                onClick={handleSubmitOrder}
                className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base rounded-2xl shadow-lg flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <RotateCw className="h-5 w-5 mr-2 animate-spin" />
                    <span>Enviando Pedido...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5 mr-2" />
                    <span>Confirmar Pedido</span>
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={onBackToCart}
                className="w-full h-11 rounded-2xl border-slate-300 font-bold text-slate-700"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Voltar e Corrigir Carrinho
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
