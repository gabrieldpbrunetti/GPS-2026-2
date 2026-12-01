import React, { useState, useEffect, useCallback } from "react";
import {
  UtensilsCrossed,
  RotateCw,
  AlertTriangle,
  Layers,
  Check,
  Ban,
  Clock,
  Sparkles,
  Info,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import { TotemCategoryCatalog, TotemProduct } from "../types/product";
import { fetchTotemCatalog } from "../services/api";

export const TotemKioskPage: React.FC = () => {
  const [catalog, setCatalog] = useState<TotemCategoryCatalog[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [selectedProductFeedback, setSelectedProductFeedback] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<TotemProduct | null>(null);

  const loadTotemCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTotemCatalog();
      setCatalog(data);
      setLastUpdated(new Date());

      if (data.length > 0) {
        setSelectedCategoryId((prev) => {
          const exists = data.some((c) => c.id === prev);
          return exists ? prev : data[0].id;
        });
      } else {
        setSelectedCategoryId(null);
      }
    } catch (err: any) {
      setError(err.message || "Erro de conexão ao carregar o cardápio do totem.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTotemCatalog();
  }, [loadTotemCatalog]);

  const activeCategory = catalog.find((c) => c.id === selectedCategoryId) || catalog[0];
  const productsToDisplay: TotemProduct[] = activeCategory ? activeCategory.products : [];

  const handleSelectProduct = (product: TotemProduct) => {
    if (!product.is_available) return;
    setDetailProduct(product);
    setSelectedProductFeedback(product.name);
    setTimeout(() => setSelectedProductFeedback(null), 3000);
  };

  // T10: Simulação de indisponibilidade de dados e estado de erro recuperável
  if (error && !loading) {
    return (
      <div className="h-screen w-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 select-none">
        <div className="max-w-md w-full bg-slate-800 rounded-3xl p-8 border border-slate-700 text-center shadow-2xl">
          <div className="h-16 w-16 mx-auto rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Cardápio Indisponível</h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            Não foi possível carregar as informações do cardápio neste momento. O sistema tentará restabelecer a conexão.
          </p>
          <div className="p-3 bg-slate-900/60 rounded-xl text-xs font-mono text-rose-300 mb-6 border border-rose-900/30">
            {error}
          </div>
          <Button
            size="lg"
            onClick={loadTotemCatalog}
            className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white text-base font-bold rounded-2xl shadow-lg"
          >
            <RotateCw className="h-5 w-5 mr-2" />
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-slate-200/80 flex items-center justify-center overflow-hidden select-none font-sans">
      {/* 
        MOLDURA VERTICAL DO TOTEM (PORTRAIT QUIOSQUE)
        - Em telas widescreen de computador, renderiza centralizado no formato totem vertical (aspect 9:16 ou max-w-xl).
        - Em telas reais de totem vertical touch (1080x1920), ocupa 100% da área útil.
      */}
      <div className="w-full h-full max-w-[620px] bg-slate-50 flex flex-col shadow-2xl border-x border-slate-300 overflow-hidden relative">
        
        {/* 1. TOPO DO TOTEM VERTICAL: LOGO & BOAS-VINDAS */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 shadow-sm z-20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 rounded-2xl bg-rose-600 flex items-center justify-center text-white shadow-md">
                <UtensilsCrossed className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl font-black text-slate-900 tracking-tight">TotemFlex</h1>
                  <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 text-[10px] font-bold px-2 py-0.5">
                    Totem Vertical
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 font-medium flex items-center mt-0.5">
                  <Sparkles className="h-3 w-3 mr-1 text-rose-500" />
                  Toque na tela para escolher seus produtos
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={loadTotemCatalog}
              disabled={loading}
              className="h-10 px-3 border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl shadow-sm"
              title="Sincronizar dados com o servidor"
            >
              <RotateCw className={`h-3.5 w-3.5 mr-1 text-rose-600 ${loading ? "animate-spin" : ""}`} />
              Atualizar
            </Button>
          </div>

          {/* Banner de feedback temporário ao tocar no item */}
          {selectedProductFeedback && (
            <div className="mt-3 animate-in fade-in slide-in-from-top-2 bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm">
              <span className="flex items-center">
                <Check className="h-4 w-4 mr-1.5 text-emerald-600 shrink-0" />
                Item selecionado: <strong>"{selectedProductFeedback}"</strong>
              </span>
              <span className="text-[10px] text-emerald-700">Visualizando</span>
            </div>
          )}
        </header>

        {/* 2. BARRA DE CATEGORIAS HORIZONTAL TOUCH-FRIENDLY (CARROSSEL SUPERIOR) */}
        <nav className="bg-white border-b border-slate-200 px-4 py-3 shrink-0 z-10">
          <div className="flex space-x-2 overflow-x-auto no-scrollbar scroll-smooth py-1">
            {catalog.length === 0 && !loading ? (
              <p className="text-xs text-slate-400 py-1">Nenhuma categoria disponível</p>
            ) : (
              catalog.map((category) => {
                const isSelected = category.id === selectedCategoryId;
                const availableCount = category.products.filter((p) => p.is_available).length;

                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategoryId(category.id)}
                    className={`shrink-0 flex items-center space-x-2 px-4 py-2.5 rounded-2xl font-bold text-xs transition-all border ${
                      isSelected
                        ? "bg-rose-600 text-white border-rose-600 shadow-md scale-102"
                        : "bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200"
                    }`}
                  >
                    <UtensilsCrossed className={`h-4 w-4 ${isSelected ? "text-white" : "text-rose-600"}`} />
                    <span className="whitespace-nowrap">{category.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        isSelected ? "bg-white/20 text-white" : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      {availableCount}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </nav>

        {/* 3. VITRINE VERTICAL DE PRODUTOS (SCROLL VERTICAL COM ALVOS TOUCH AMPLOS) */}
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-extrabold text-slate-900">
              {activeCategory ? activeCategory.name : "Produtos"}
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {productsToDisplay.length} item(ns)
            </span>
          </div>

          {/* T09: Tratamento de Catálogo Vazio sem Travamento */}
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400">
              <RotateCw className="h-8 w-8 animate-spin text-rose-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700">Carregando cardápio do totem...</p>
            </div>
          ) : productsToDisplay.length === 0 ? (
            <div className="h-72 rounded-3xl border-2 border-dashed border-slate-200 bg-white flex flex-col items-center justify-center p-6 text-center shadow-sm">
              <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                <Layers className="h-7 w-7" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Cardápio em Atualização</h3>
              <p className="text-slate-500 text-xs max-w-xs mt-1 leading-relaxed">
                Nenhum produto cadastrado nesta categoria no momento. Solicite a inclusão no painel de gestão.
              </p>
              <Button
                onClick={loadTotemCatalog}
                size="sm"
                className="mt-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl"
              >
                <RotateCw className="h-3.5 w-3.5 mr-1.5" />
                Atualizar Cardápio
              </Button>
            </div>
          ) : (
            /* LISTAGEM / GRID VERTICAL DE PRODUTOS */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {productsToDisplay.map((product) => {
                const isAvailable = product.is_available;

                return (
                  <Card
                    key={product.id}
                    onClick={() => handleSelectProduct(product)}
                    className={`overflow-hidden border transition-all duration-200 flex flex-col rounded-2xl bg-white ${
                      isAvailable
                        ? "hover:shadow-md hover:border-rose-300 border-slate-200 cursor-pointer active:scale-98"
                        : "opacity-75 bg-slate-100/70 border-slate-200 cursor-not-allowed"
                    }`}
                  >
                    {/* Foto do Prato */}
                    <div className="relative h-36 w-full bg-slate-100 overflow-hidden shrink-0">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className={`h-full w-full object-cover transition-transform duration-300 ${
                            isAvailable ? "hover:scale-105" : "grayscale"
                          }`}
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-rose-50/40 text-rose-300">
                          <UtensilsCrossed className="h-12 w-12" />
                        </div>
                      )}

                      {/* Badge de Disponibilidade Fixado na Imagem */}
                      <div className="absolute top-2.5 right-2.5">
                        {isAvailable ? (
                          <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 font-bold px-2.5 py-0.5 text-[11px] shadow-sm">
                            Disponível
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-600 text-white hover:bg-rose-600 font-bold px-2 py-0.5 text-[11px] shadow-sm flex items-center">
                            <Ban className="h-3 w-3 mr-1" />
                            Esgotado
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Dados do Produto */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3
                          className={`text-sm font-bold leading-snug line-clamp-1 ${
                            isAvailable ? "text-slate-900" : "text-slate-500"
                          }`}
                        >
                          {product.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                          {product.description || "Item preparado com ingredientes frescos selecionados."}
                        </p>
                      </div>

                      {/* Preço e Botão Touch Grande */}
                      <div className="pt-2.5 mt-2.5 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase block leading-none">Preço</span>
                          <span
                            className={`text-base font-black ${
                              isAvailable ? "text-slate-900" : "text-slate-400"
                            }`}
                          >
                            {formatCurrency(product.base_price)}
                          </span>
                        </div>

                        {isAvailable ? (
                          <Button
                            size="sm"
                            className="h-9 px-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-sm flex items-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectProduct(product);
                            }}
                          >
                            <span>Ver</span>
                            <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            disabled
                            variant="secondary"
                            className="h-9 px-2.5 bg-slate-200 text-slate-500 font-semibold rounded-xl text-[11px]"
                          >
                            Indisponível
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Dica de usabilidade do totem */}
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start space-x-2.5 text-xs text-rose-900">
            <Info className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="leading-snug">
              Selecione qualquer produto disponível para consultar preço e ingredientes. O totem atualiza os dados em tempo real.
            </p>
          </div>
        </main>

        {/* 4. FOOTER FIXO DO TOTEM VERTICAL */}
        <footer className="bg-white border-t border-slate-200 px-5 py-3 shrink-0 flex items-center justify-between text-xs text-slate-500 font-medium shadow-sm">
          <div className="flex items-center space-x-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-semibold text-slate-700">Totem Online (Vertical)</span>
          </div>

          <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
            <Clock className="h-3 w-3" />
            <span>{lastUpdated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
          </div>
        </footer>
      </div>

      {/* MODAL DE DETALHE DO PRODUTO E ADICIONAIS (TF-03) */}
      <Dialog open={!!detailProduct} onOpenChange={(open) => !open && setDetailProduct(null)}>
        <DialogContent className="max-w-md bg-white border-slate-200 rounded-3xl p-0 overflow-hidden shadow-2xl">
          {detailProduct && (
            <>
              <div className="relative h-48 w-full bg-slate-100">
                {detailProduct.image_url ? (
                  <img
                    src={detailProduct.image_url}
                    alt={detailProduct.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-rose-50 text-rose-300">
                    <UtensilsCrossed className="h-16 w-16" />
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4">
                <DialogHeader>
                  <div className="flex items-start justify-between gap-2">
                    <DialogTitle className="text-xl font-black text-slate-900">
                      {detailProduct.name}
                    </DialogTitle>
                    <span className="text-lg font-black text-rose-600 shrink-0">
                      {formatCurrency(detailProduct.base_price)}
                    </span>
                  </div>
                  <DialogDescription className="text-slate-600 text-sm text-left pt-1">
                    {detailProduct.description || "Item preparado com ingredientes selecionados."}
                  </DialogDescription>
                </DialogHeader>

                <div className="border-t border-slate-200 pt-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Adicionais disponíveis
                  </p>
                  {detailProduct.modifiers.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">
                      Este item não possui adicionais configurados.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {detailProduct.modifiers.map((mod) => (
                        <div
                          key={mod.id}
                          className={`flex items-center justify-between p-3 rounded-xl border text-sm ${
                            mod.is_available
                              ? "bg-slate-50 border-slate-200 text-slate-800"
                              : "bg-slate-100/70 border-slate-200 text-slate-400 opacity-75"
                          }`}
                        >
                          <div>
                            <p className="font-semibold">{mod.name}</p>
                            <p className="text-[11px] text-slate-500">{mod.group_name}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-xs">
                              + {formatCurrency(mod.price)}
                            </span>
                            {!mod.is_available && (
                              <Badge variant="unavailable" className="text-[10px]">
                                Esgotado
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <DialogFooter className="pt-2">
                  <Button
                    onClick={() => setDetailProduct(null)}
                    className="w-full h-12 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl"
                  >
                    Fechar Detalhes
                  </Button>
                </DialogFooter>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
