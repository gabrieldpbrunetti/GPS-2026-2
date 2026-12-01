import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Layers,
  UtensilsCrossed,
  RefreshCw,
  Archive,
  Tag,
  ListPlus,
  ClipboardList,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  Product,
  Category,
  Modifier,
  ProductFormData,
  CategoryFormData,
  ModifierFormData,
} from "../types/product";
import {
  fetchProducts,
  fetchCategories,
  fetchModifiers,
  createProduct,
  updateProduct,
  toggleProductAvailability,
  deactivateProduct,
  createCategory,
  updateCategory,
  deactivateCategory,
  createModifier,
  updateModifier,
  toggleModifierAvailability,
  deactivateModifier,
} from "../services/api";
import { ProductFormModal } from "../components/ProductFormModal";
import { CategoryFormModal } from "../components/CategoryFormModal";
import { ModifierFormModal } from "../components/ModifierFormModal";
import { OrderKanbanBoard } from "../components/admin/OrderKanbanBoard";
import { BrandThemeForm } from "../components/admin/BrandThemeForm";

type AdminTab = "products" | "categories" | "modifiers" | "orders" | "settings";

export const AdminProductsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [modifiers, setModifiers] = useState<Modifier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "AVAILABLE" | "UNAVAILABLE">("ALL");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modals State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);

  const [isModifierModalOpen, setIsModifierModalOpen] = useState(false);
  const [modifierToEdit, setModifierToEdit] = useState<Modifier | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [productsData, categoriesData, modifiersData] = await Promise.all([
        fetchProducts(false),
        fetchCategories(true),
        fetchModifiers(false),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setModifiers(modifiersData);
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Erro ao conectar com a API FastAPI.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  // --- PRODUCTS HANDLERS ---
  const handleSaveProduct = async (data: ProductFormData, id?: number) => {
    if (id) {
      const updated = await updateProduct(id, data);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      showNotification(`Produto "${updated.name}" atualizado com sucesso!`);
    } else {
      const created = await createProduct(data);
      setProducts((prev) => [created, ...prev]);
      showNotification(`Produto "${created.name}" cadastrado com sucesso!`);
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    const newStatus = !product.is_available;
    try {
      const updated = await toggleProductAvailability(product.id, newStatus);
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      showNotification(
        `Disponibilidade de "${product.name}" alterada para ${newStatus ? "Disponível" : "Indisponível"}.`
      );
    } catch {
      showNotification("Erro ao alterar disponibilidade do produto.", "error");
    }
  };

  const handleDeactivateProduct = async (product: Product) => {
    if (
      !window.confirm(
        `Deseja realmente desativar o produto "${product.name}"? O produto sairá de oferta, mas seu registro será preservado no histórico.`
      )
    ) {
      return;
    }
    try {
      await deactivateProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showNotification(`Produto "${product.name}" desativado com sucesso (preservado no histórico).`);
    } catch {
      showNotification("Erro ao desativar produto.", "error");
    }
  };

  // --- CATEGORIES HANDLERS ---
  const handleSaveCategory = async (data: CategoryFormData, id?: number) => {
    if (id) {
      const updated = await updateCategory(id, data);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showNotification(`Categoria "${updated.name}" atualizada com sucesso!`);
    } else {
      const created = await createCategory(data);
      setCategories((prev) => [...prev, created]);
      showNotification(`Categoria "${created.name}" cadastrada com sucesso!`);
    }
  };

  const handleToggleCategoryActive = async (category: Category) => {
    try {
      const updated = await updateCategory(category.id, { is_active: !category.is_active });
      setCategories((prev) => prev.map((c) => (c.id === category.id ? updated : c)));
      showNotification(
        `Categoria "${category.name}" ${updated.is_active ? "ativada" : "desativada"} com sucesso.`
      );
    } catch {
      showNotification("Erro ao atualizar status da categoria.", "error");
    }
  };

  const handleDeactivateCategory = async (category: Category) => {
    if (!window.confirm(`Deseja desativar a categoria "${category.name}"?`)) return;
    try {
      const updated = await deactivateCategory(category.id);
      setCategories((prev) => prev.map((c) => (c.id === category.id ? updated : c)));
      showNotification(`Categoria "${category.name}" desativada.`);
    } catch {
      showNotification("Erro ao desativar categoria.", "error");
    }
  };

  // --- MODIFIERS HANDLERS ---
  const handleSaveModifier = async (data: ModifierFormData, id?: number) => {
    if (id) {
      const updated = await updateModifier(id, data);
      setModifiers((prev) => prev.map((m) => (m.id === id ? updated : m)));
      showNotification(`Adicional "${updated.name}" atualizado com sucesso!`);
    } else {
      const created = await createModifier(data);
      setModifiers((prev) => [...prev, created]);
      showNotification(`Adicional "${created.name}" cadastrado com sucesso!`);
    }
  };

  const handleToggleModifierAvailability = async (modifier: Modifier) => {
    const newStatus = !modifier.is_available;
    try {
      const updated = await toggleModifierAvailability(modifier.id, newStatus);
      setModifiers((prev) => prev.map((m) => (m.id === modifier.id ? updated : m)));
      showNotification(
        `Adicional "${modifier.name}" marcado como ${newStatus ? "Disponível" : "Esgotado"}.`
      );
    } catch {
      showNotification("Erro ao atualizar adicional.", "error");
    }
  };

  const handleDeactivateModifier = async (modifier: Modifier) => {
    if (!window.confirm(`Deseja desativar o adicional "${modifier.name}"?`)) return;
    try {
      await deactivateModifier(modifier.id);
      setModifiers((prev) => prev.filter((m) => m.id !== modifier.id));
      showNotification(`Adicional "${modifier.name}" desativado com sucesso.`);
    } catch {
      showNotification("Erro ao desativar adicional.", "error");
    }
  };

  const activeCategories = categories.filter((c) => c.is_active);

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));

    if (statusFilter === "AVAILABLE") return matchesSearch && p.is_available;
    if (statusFilter === "UNAVAILABLE") return matchesSearch && !p.is_available;
    return matchesSearch;
  });

  const countAvailable = products.filter((p) => p.is_available).length;
  const countUnavailable = products.filter((p) => !p.is_available).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-rose-600 flex items-center justify-center text-white font-bold shadow">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
                TotemFlex <span className="text-rose-600 font-normal">| Painel Administrativo</span>
              </h1>
              <p className="text-xs text-slate-500">Catálogo Completo: Produtos, Categorias e Adicionais</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              disabled={loading}
              className="border-slate-300 text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Atualizar
            </Button>

            {activeTab === "products" && (
              <Button
                onClick={() => {
                  setProductToEdit(null);
                  setIsProductModalOpen(true);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Novo Produto
              </Button>
            )}
            {activeTab === "categories" && (
              <Button
                onClick={() => {
                  setCategoryToEdit(null);
                  setIsCategoryModalOpen(true);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Nova Categoria
              </Button>
            )}
            {activeTab === "modifiers" && (
              <Button
                onClick={() => {
                  setModifierToEdit(null);
                  setIsModifierModalOpen(true);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Novo Adicional
              </Button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-6 border-t border-slate-100 bg-slate-50/50">
          <button
            onClick={() => setActiveTab("products")}
            className={`py-3 text-sm font-semibold border-b-2 flex items-center space-x-2 transition-colors ${
              activeTab === "products"
                ? "border-rose-600 text-rose-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" />
            <span>Produtos ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("categories")}
            className={`py-3 text-sm font-semibold border-b-2 flex items-center space-x-2 transition-colors ${
              activeTab === "categories"
                ? "border-rose-600 text-rose-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Tag className="h-4 w-4" />
            <span>Categorias ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("modifiers")}
            className={`py-3 text-sm font-semibold border-b-2 flex items-center space-x-2 transition-colors ${
              activeTab === "modifiers"
                ? "border-rose-600 text-rose-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <ListPlus className="h-4 w-4" />
            <span>Adicionais ({modifiers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("orders")}
            className={`py-3 text-sm font-semibold border-b-2 flex items-center space-x-2 transition-colors ${
              activeTab === "orders"
                ? "border-rose-600 text-rose-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Pedidos (KDS)</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`py-3 text-sm font-semibold border-b-2 flex items-center space-x-2 transition-colors ${
              activeTab === "settings"
                ? "border-rose-600 text-rose-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Palette className="h-4 w-4" />
            <span>Identidade Visual</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {feedback && (
          <div
            className={`flex items-center p-4 rounded-xl border transition-all ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle className="h-5 w-5 mr-3 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 mr-3 text-rose-600 shrink-0" />
            )}
            <span className="font-medium text-sm">{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: PRODUCTS */}
        {activeTab === "products" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border-slate-200 shadow-sm bg-white">
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total de Produtos</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{products.length}</h3>
                  </div>
                  <div className="h-11 w-11 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                    <Layers className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm bg-white">
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Disponíveis (Ativos)</p>
                    <h3 className="text-2xl font-bold text-emerald-700 mt-1">{countAvailable}</h3>
                  </div>
                  <div className="h-11 w-11 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm bg-white">
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">Indisponíveis (Esgotados)</p>
                    <h3 className="text-2xl font-bold text-rose-700 mt-1">{countUnavailable}</h3>
                  </div>
                  <div className="h-11 w-11 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
                    <Archive className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Buscar por nome ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 border-slate-300 focus-visible:ring-rose-500"
                />
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">Filtrar:</span>
                <Button
                  variant={statusFilter === "ALL" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("ALL")}
                  className={statusFilter === "ALL" ? "bg-slate-900 text-white" : "border-slate-300 text-slate-700"}
                >
                  Todos ({products.length})
                </Button>
                <Button
                  variant={statusFilter === "AVAILABLE" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("AVAILABLE")}
                  className={
                    statusFilter === "AVAILABLE"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "border-slate-300 text-slate-700"
                  }
                >
                  Ativos ({countAvailable})
                </Button>
                <Button
                  variant={statusFilter === "UNAVAILABLE" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("UNAVAILABLE")}
                  className={
                    statusFilter === "UNAVAILABLE"
                      ? "bg-rose-600 text-white hover:bg-rose-700"
                      : "border-slate-300 text-slate-700"
                  }
                >
                  Inativos ({countUnavailable})
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {loading ? (
                <div className="p-12 text-center text-slate-500">
                  <RefreshCw className="h-8 w-8 mx-auto animate-spin text-rose-600 mb-3" />
                  <p className="font-medium text-sm">Carregando catálogo de produtos...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <Layers className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                  <h3 className="text-base font-semibold text-slate-800">Nenhum produto encontrado</h3>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100/70 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                        <th className="py-3.5 px-4">Produto</th>
                        <th className="py-3.5 px-4">Categoria</th>
                        <th className="py-3.5 px-4">Adicionais</th>
                        <th className="py-3.5 px-4">Preço Base</th>
                        <th className="py-3.5 px-4 text-center">Disponibilidade</th>
                        <th className="py-3.5 px-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredProducts.map((product) => {
                        const cat = categories.find((c) => c.id === product.category_id);
                        return (
                          <tr
                            key={product.id}
                            className={`hover:bg-slate-50/80 transition-colors ${
                              !product.is_available ? "bg-slate-50/40 opacity-80" : ""
                            }`}
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center space-x-3">
                                {product.image_url ? (
                                  <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
                                  />
                                ) : (
                                  <div className="h-10 w-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                                    <UtensilsCrossed className="h-5 w-5" />
                                  </div>
                                )}
                                <div>
                                  <p className="font-semibold text-slate-900 leading-tight">{product.name}</p>
                                  {product.description && (
                                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5 max-w-md">
                                      {product.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                                {cat ? cat.name : "Geral"}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600">
                              {(product.modifiers || []).length} associado(s)
                            </td>

                            <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                              {formatCurrency(product.base_price)}
                            </td>

                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center space-x-2">
                                <Switch
                                  checked={product.is_available}
                                  onCheckedChange={() => handleToggleAvailability(product)}
                                  title="Alternar disponibilidade imediata"
                                />
                                <Badge variant={product.is_available ? "available" : "unavailable"}>
                                  {product.is_available ? "Disponível" : "Esgotado"}
                                </Badge>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end space-x-1.5">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setProductToEdit(product);
                                    setIsProductModalOpen(true);
                                  }}
                                  className="h-8 px-2.5 border-slate-300 text-slate-700 hover:text-rose-600 hover:border-rose-300"
                                >
                                  <Edit2 className="h-3.5 w-3.5 mr-1" />
                                  Editar
                                </Button>

                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeactivateProduct(product)}
                                  className="h-8 px-2.5 border-slate-300 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                                  Desativar
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: CATEGORIES */}
        {activeTab === "categories" && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-4">Ordem</th>
                    <th className="py-3.5 px-4">Nome</th>
                    <th className="py-3.5 px-4">Descrição</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4 font-mono text-slate-500">#{cat.display_order}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{cat.name}</td>
                      <td className="py-3.5 px-4 text-slate-500">{cat.description || "—"}</td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <Switch
                            checked={cat.is_active}
                            onCheckedChange={() => handleToggleCategoryActive(cat)}
                          />
                          <Badge variant={cat.is_active ? "available" : "unavailable"}>
                            {cat.is_active ? "Ativa" : "Inativa"}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setCategoryToEdit(cat);
                            setIsCategoryModalOpen(true);
                          }}
                          className="h-8 px-2.5 border-slate-300 text-slate-700 hover:text-rose-600"
                        >
                          <Edit2 className="h-3.5 w-3.5 mr-1" />
                          Editar
                        </Button>
                        {cat.is_active && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeactivateCategory(cat)}
                            className="h-8 px-2.5 border-slate-300 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Desativar
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: MODIFIERS */}
        {activeTab === "modifiers" && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {modifiers.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <ListPlus className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                <h3 className="text-base font-semibold text-slate-800">Nenhum adicional cadastrado</h3>
                <Button
                  onClick={() => {
                    setModifierToEdit(null);
                    setIsModifierModalOpen(true);
                  }}
                  className="mt-4 bg-rose-600 hover:bg-rose-700 text-white"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Cadastrar Primeiro Adicional
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/70 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      <th className="py-3.5 px-4">Adicional</th>
                      <th className="py-3.5 px-4">Grupo</th>
                      <th className="py-3.5 px-4">Preço Extra</th>
                      <th className="py-3.5 px-4 text-center">Disponibilidade</th>
                      <th className="py-3.5 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {modifiers.map((mod) => (
                      <tr key={mod.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{mod.name}</td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            {mod.group_name}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">{formatCurrency(mod.price)}</td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <Switch
                              checked={mod.is_available}
                              onCheckedChange={() => handleToggleModifierAvailability(mod)}
                            />
                            <Badge variant={mod.is_available ? "available" : "unavailable"}>
                              {mod.is_available ? "Disponível" : "Esgotado"}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setModifierToEdit(mod);
                              setIsModifierModalOpen(true);
                            }}
                            className="h-8 px-2.5 border-slate-300 text-slate-700 hover:text-rose-600"
                          >
                            <Edit2 className="h-3.5 w-3.5 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeactivateModifier(mod)}
                            className="h-8 px-2.5 border-slate-300 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Desativar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ORDERS KDS */}
        {activeTab === "orders" && (
          <OrderKanbanBoard onNotify={showNotification} />
        )}

        {/* TAB 5: STORE IDENTITY */}
        {activeTab === "settings" && (
          <BrandThemeForm onNotify={showNotification} />
        )}
      </main>

      {/* Modals */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleSaveProduct}
        productToEdit={productToEdit}
        categories={activeCategories.length > 0 ? activeCategories : categories}
        modifiers={modifiers}
      />

      <CategoryFormModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
        categoryToEdit={categoryToEdit}
      />

      <ModifierFormModal
        isOpen={isModifierModalOpen}
        onClose={() => setIsModifierModalOpen(false)}
        onSave={handleSaveModifier}
        modifierToEdit={modifierToEdit}
      />
    </div>
  );
};
