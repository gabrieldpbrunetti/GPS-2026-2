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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

  const loadTotemCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTotemCatalog();
      setCatalog(data);
      setLastUpdated(new Date());

      // Mantém a categoria selecionada ou seleciona a primeira disponível
      if (data.length > 0) {
        setSelectedCategoryId((prev) => {
          const exists = data.some((c) => c.id === prev);
          return exists ? prev : data[0].id;
        });
      } else {
        setSelectedCategoryId(null);
      }
    } catch (err: any) {
      setError(err.message || "Erro de conexão ao carregar o catálogo do totem.");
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
    setSelectedProductFeedback(product.name);
    setTimeout(() => setSelectedProductFeedback(null), 3000);
  };

  // T10: Simulação de indisponibilidade de dados e estado de erro recuperável
  if (error && !loading) {
    return (
      <div className="h-screen w-screen bg-slate-900 text-white flex flex-col items-center justify-center p-8 select-none">
        <div className="max-w-md w-full bg-slate-800 rounded-2xl p-8 border border-slate-700 text-center shadow-2xl">
          <div className="h-16 w-16 mx-auto rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Cardápio Indisponível</h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            Não foi possível carregar as informações do cardápio neste momento. O sistema tentará restabelecer a conexão.
          </p>
          <div className="p-3 bg-slate-900/60 rounded-lg text-xs font-mono text-rose-300 mb-6 border border-rose-900/30">
            {error}
          </div>
          <Button
            size="lg"
            onClick={loadTotemCatalog}
            className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white text-base font-bold shadow-lg"
          >
            <RotateCw className="h-5 w-5 mr-2" />
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100 select-none font-sans">
      {/* 1. TOP BAR HORIZONTAL FIXA */}
      <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 shadow-sm z-30">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-rose-600 flex items-center justify-center text-white shadow-md">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">TotemFlex</h1>
              <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 text-xs font-semibold">
                Autoatendimento
              </Badge>
            </div>
            <p className="text-xs text-slate-500 font-medium flex items-center mt-0.5">
              <Sparkles className="h-3 w-3 mr-1 text-rose-500" />
              Consulte nosso cardápio e faça sua escolha na tela horizontal
            </p>
          </div>
        </div>

        {/* Feedback visual de seleção */}
        {selectedProductFeedback && (
          <div className="animate-in fade-in slide-in-from-top-2 bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-2 rounded-xl text-sm font-semibold flex items-center shadow-sm">
            <Check className="h-4 w-4 mr-2 text-emerald-600" />
            Item visualizado: "{selectedProductFeedback}"
          </div>
        )}

        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Última Atualização</p>
            <p className="text-sm font-bold text-slate-700 flex items-center justify-end">
              <Clock className="h-3.5 w-3.5 mr-1 text-slate-400" />
              {lastUpdated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </p>
          </div>

          <Button
            variant="outline"
            onClick={loadTotemCatalog}
            disabled={loading}
            className="h-12 px-5 border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold shadow-sm"
          >
            <RotateCw className={`h-4 w-4 mr-2 text-rose-600 ${loading ? "animate-spin" : ""}`} />
            Atualizar Cardápio
          </Button>
        </div>
      </header>

      {/* 2. CORPO PRINCIPAL - ESTRITAMENTE HORIZONTAL (LANDSCAPE) */}
      <div className="flex-1 flex flex-row overflow-hidden">
        {/* COLUNA ESQUERDA: NAVEGAÇÃO DE CATEGORIAS (22% LARGURA) */}
        <aside className="w-72 min-w-[260px] bg-white border-r border-slate-200 p-4 flex flex-col shrink-0 shadow-sm overflow-y-auto">
          <div className="px-2 py-3 mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Categorias</p>
            <h2 className="text-sm font-semibold text-slate-700">Selecione para navegar</h2>
          </div>

          <div className="space-y-2 flex-1">
            {catalog.length === 0 && !loading ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                Nenhuma categoria ativa
              </div>
            ) : (
              catalog.map((category) => {
                const isSelected = category.id === selectedCategoryId;
                const totalProds = category.products.length;
                const availableProds = category.products.filter((p) => p.is_available).length;

                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategoryId(category.id)}
                    className={`w-full text-left p-4 rounded-xl transition-all flex items-center justify-between border ${
                      isSelected
                        ? "bg-rose-600 text-white border-rose-600 shadow-md translate-x-1"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`h-10 w-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                          isSelected ? "bg-white/20 text-white" : "bg-white text-rose-600 shadow-sm"
                        }`}
                      >
                        <UtensilsCrossed className="h-5 w-5" />
                      </div>
                      <div>
                        <p className={`font-bold text-sm leading-tight ${isSelected ? "text-white" : "text-slate-900"}`}>
                          {category.name}
                        </p>
                        <p className={`text-xs mt-0.5 ${isSelected ? "text-white/80" : "text-slate-500"}`}>
                          {availableProds} disponíveis ({totalProds} total)
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Banner auxiliar na lateral esquerda */}
          <div className="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200/80">
            <div className="flex items-start space-x-2">
              <Info className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
              <p className="text-xs text-rose-900 leading-relaxed font-medium">
                Toque nos itens disponíveis para consultar detalhes e preços atualizados em tempo real.
              </p>
            </div>
          </div>
        </aside>

        {/* COLUNA PRINCIPAL: VITRINE DE PRODUTOS (HORIZONTAL GRID) */}
        <main className="flex-1 overflow-y-auto p-8 bg-slate-50/70">
          <div className="max-w-6xl mx-auto">
            {/* Header da Categoria Ativa */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  {activeCategory ? activeCategory.name : "Cardápio"}
                </h2>
                <p className="text-sm text-slate-500 font-medium mt-0.5">
                  Itens cadastrados e atualizados pela administração do estabelecimento
                </p>
              </div>

              <span className="text-sm font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                Exibindo {productsToDisplay.length} produto(s)
              </span>
            </div>

            {/* T09: Tratamento de Catálogo Vazio sem Travamento */}
            {loading ? (
              <div className="h-96 flex flex-col items-center justify-center text-slate-400">
                <RotateCw className="h-10 w-10 animate-spin text-rose-600 mb-3" />
                <p className="text-base font-semibold text-slate-700">Carregando produtos do totem...</p>
              </div>
            ) : productsToDisplay.length === 0 ? (
              <div className="h-96 rounded-2xl border-2 border-dashed border-slate-200 bg-white flex flex-col items-center justify-center p-8 text-center shadow-sm">
                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                  <Layers className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">Nenhum produto cadastrado nesta categoria</h3>
                <p className="text-slate-500 text-sm max-w-md mt-2 leading-relaxed">
                  Os produtos adicionados ou reativados no painel administrativo aparecerão aqui automaticamente após atualização.
                </p>
                <Button
                  onClick={loadTotemCatalog}
                  className="mt-6 bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                >
                  <RotateCw className="h-4 w-4 mr-2" />
                  Atualizar Cardápio
                </Button>
              </div>
            ) : (
              /* GRID DE PRODUTOS TOUCH-FRIENDLY (2 A 3 COLUNAS HORIZONTAIS) */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {productsToDisplay.map((product) => {
                  const isAvailable = product.is_available;

                  return (
                    <Card
                      key={product.id}
                      className={`overflow-hidden border transition-all duration-200 flex flex-col bg-white ${
                        isAvailable
                          ? "hover:shadow-lg hover:border-rose-300 border-slate-200 cursor-pointer"
                          : "opacity-75 bg-slate-50 border-slate-200 cursor-not-allowed"
                      }`}
                      onClick={() => handleSelectProduct(product)}
                    >
                      {/* Imagem do Produto */}
                      <div className="relative h-48 w-full bg-slate-100 overflow-hidden shrink-0">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className={`h-full w-full object-cover transition-transform duration-300 ${
                              isAvailable ? "hover:scale-105" : "grayscale"
                            }`}
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-rose-50/50 text-rose-300">
                            <UtensilsCrossed className="h-16 w-16" />
                          </div>
                        )}

                        {/* Badge de Disponibilidade Fixado na Imagem */}
                        <div className="absolute top-3 right-3">
                          {isAvailable ? (
                            <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 font-bold px-3 py-1 text-xs shadow-md">
                              Disponível
                            </Badge>
                          ) : (
                            <Badge className="bg-rose-600 text-white hover:bg-rose-600 font-bold px-3 py-1 text-xs shadow-md flex items-center">
                              <Ban className="h-3 w-3 mr-1" />
                              Esgotado
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Informações do Produto */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3
                            className={`text-lg font-bold leading-snug line-clamp-2 ${
                              isAvailable ? "text-slate-900" : "text-slate-500"
                            }`}
                          >
                            {product.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                            {product.description || "Delicioso item preparado com ingredientes selecionados."}
                          </p>
                        </div>

                        {/* Preço e Ação */}
                        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400 font-semibold uppercase block">Preço</span>
                            <span
                              className={`text-xl font-black ${
                                isAvailable ? "text-slate-900" : "text-slate-400"
                              }`}
                            >
                              {formatCurrency(product.base_price)}
                            </span>
                          </div>

                          {/* Botão de Seleção (Desabilitado se Esgotado) */}
                          {isAvailable ? (
                            <Button
                              size="sm"
                              className="h-11 px-5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-sm text-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectProduct(product);
                              }}
                            >
                              Consultar
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              disabled
                              variant="secondary"
                              className="h-11 px-4 bg-slate-200 text-slate-500 font-semibold rounded-xl text-xs"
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
          </div>
        </main>
      </div>

      {/* 3. FOOTER HORIZONTAL DE NAVEGAÇÃO E ACESSO RÁPIDO */}
      <footer className="h-12 bg-white border-t border-slate-200 px-8 flex items-center justify-between shrink-0 text-xs text-slate-500 font-medium">
        <div className="flex items-center space-x-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
          <span>Terminal Conectado • Modo Paisagem (16:9)</span>
        </div>
        <div>TotemFlex Kiosk Software • Versão 1.0 (Incremento TF-02)</div>
      </footer>
    </div>
  );
};
