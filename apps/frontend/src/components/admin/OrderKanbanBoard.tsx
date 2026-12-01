import React, { useState, useEffect, useCallback } from "react";
import {
  RefreshCw,
  Clock,
  CheckCircle2,
  ChefHat,
  BellRing,
  XCircle,
  AlertCircle,
  ArrowRight,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { OrderResponse, OrderStatus } from "../../types/product";
import { fetchAdminOrders, updateOrderStatus } from "../../services/api";

interface OrderKanbanBoardProps {
  onNotify?: (text: string, type?: "success" | "error") => void;
}

const COLUMNS: {
  status: OrderStatus;
  title: string;
  nextStatus?: OrderStatus;
  nextLabel?: string;
  accentClass: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    status: "RECEIVED",
    title: "Recebido",
    nextStatus: "IN_PREPARATION",
    nextLabel: "Iniciar Preparo",
    accentClass: "border-t-4 border-t-amber-500",
    icon: BellRing,
  },
  {
    status: "IN_PREPARATION",
    title: "Em Preparo",
    nextStatus: "READY",
    nextLabel: "Marcar Pronto",
    accentClass: "border-t-4 border-t-rose-600",
    icon: ChefHat,
  },
  {
    status: "READY",
    title: "Pronto",
    nextStatus: "COMPLETED",
    nextLabel: "Concluir Entrega",
    accentClass: "border-t-4 border-t-emerald-600",
    icon: CheckCircle2,
  },
  {
    status: "COMPLETED",
    title: "Concluído",
    accentClass: "border-t-4 border-t-slate-400",
    icon: ClipboardList,
  },
];

export const OrderKanbanBoard: React.FC<OrderKanbanBoardProps> = ({ onNotify }) => {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setErrorMsg(null);
      const data = await fetchAdminOrders([
        "RECEIVED",
        "IN_PREPARATION",
        "READY",
        "COMPLETED",
      ]);
      setOrders(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Erro ao carregar fila de pedidos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  const handleTransition = async (order: OrderResponse, nextStatus: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      const updated = await updateOrderStatus(order.id, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      onNotify?.(`Pedido #${order.order_number} atualizado com sucesso.`, "success");
    } catch (err: any) {
      const msg = err.message || "Erro ao atualizar status do pedido.";
      setErrorMsg(msg);
      onNotify?.(msg, "error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Fila de Pedidos da Cozinha (KDS)
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe pedidos em tempo real e avance o status com um clique.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadOrders}
          disabled={loading}
          className="border-slate-300 text-slate-700"
        >
          <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          Atualizar Fila
        </Button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center">
          <AlertCircle className="h-4 w-4 mr-2 shrink-0" />
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const Icon = col.icon;
          const colOrders = orders.filter((o) => o.status === col.status);

          return (
            <div
              key={col.status}
              className={`bg-slate-100/80 rounded-xl border border-slate-200 p-3 flex flex-col min-h-[420px] ${col.accentClass}`}
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center space-x-2">
                  <Icon className="h-4 w-4 text-slate-700" />
                  <h3 className="font-bold text-sm text-slate-900">{col.title}</h3>
                </div>
                <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-700">
                  {colOrders.length}
                </Badge>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto">
                {colOrders.length === 0 ? (
                  <div className="h-32 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                    Nenhum pedido
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <Card key={order.id} className="bg-white border-slate-200 shadow-sm">
                      <CardContent className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-base font-black text-slate-900">
                              #{order.order_number}
                            </span>
                            {order.customer_name && (
                              <p className="text-xs font-semibold text-rose-600">
                                {order.customer_name}
                              </p>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {new Date(order.created_at).toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <div className="border-t border-slate-100 pt-2 space-y-1.5 text-xs">
                          {order.items.map((item) => (
                            <div key={item.id}>
                              <p className="font-semibold text-slate-800">
                                {item.quantity}x {item.product_name}
                              </p>
                              {item.modifiers.length > 0 && (
                                <p className="text-[11px] text-slate-500 pl-3">
                                  + {item.modifiers.map((m) => m.modifier_name).join(", ")}
                                </p>
                              )}
                              {item.controlled_notes && (
                                <p className="text-[11px] text-amber-700 pl-3 font-medium">
                                  Obs: {item.controlled_notes}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                          <span className="text-slate-500 font-medium">Total</span>
                          <span className="font-black text-slate-900">
                            {formatCurrency(order.total_amount)}
                          </span>
                        </div>

                        {(col.nextStatus || col.status === "RECEIVED" || col.status === "IN_PREPARATION") && (
                          <div className="flex items-center gap-1.5 pt-1">
                            {col.nextStatus && col.nextLabel && (
                              <Button
                                size="sm"
                                disabled={updatingId === order.id}
                                onClick={() => handleTransition(order, col.nextStatus!)}
                                className="flex-1 h-8 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                              >
                                <span>{col.nextLabel}</span>
                                <ArrowRight className="h-3.5 w-3.5 ml-1" />
                              </Button>
                            )}

                            {(col.status === "RECEIVED" || col.status === "IN_PREPARATION") && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={updatingId === order.id}
                                onClick={() => handleTransition(order, "CANCELLED")}
                                className="h-8 px-2 border-slate-300 text-rose-600 hover:bg-rose-50"
                                title="Cancelar pedido"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
