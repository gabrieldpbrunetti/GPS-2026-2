import React, { useState, useEffect } from "react";
import { Palette, UtensilsCrossed, CheckCircle2, AlertTriangle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getContrastRatio, getContrastTextColor } from "@/lib/utils";
import { fetchPublicSettings, updateStoreSettings } from "../../services/api";

interface BrandThemeFormProps {
  onNotify?: (text: string, type?: "success" | "error") => void;
}

export const BrandThemeForm: React.FC<BrandThemeFormProps> = ({ onNotify }) => {
  const [storeName, setStoreName] = useState("TotemFlex");
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#E11D48");
  const [secondaryColor, setSecondaryColor] = useState("#0F172A");
  const [logoError, setLogoError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchPublicSettings();
        setStoreName(data.store_name);
        setLogoUrl(data.logo_url || "");
        setPrimaryColor(data.primary_color);
        setSecondaryColor(data.secondary_color);
      } catch (err: any) {
        onNotify?.(err.message || "Erro ao carregar configurações.", "error");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const contrastText = getContrastTextColor(primaryColor);
  const contrastRatio = getContrastRatio(primaryColor, contrastText);
  const contrastOk = contrastRatio >= 4.5;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (storeName.trim().length < 2) {
      onNotify?.("O nome do estabelecimento deve ter ao menos 2 caracteres.", "error");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateStoreSettings({
        store_name: storeName.trim(),
        logo_url: logoUrl.trim() || null,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
      });
      setStoreName(updated.store_name);
      setLogoUrl(updated.logo_url || "");
      setPrimaryColor(updated.primary_color);
      setSecondaryColor(updated.secondary_color);
      onNotify?.("Identidade visual salva e aplicada ao totem!", "success");
    } catch (err: any) {
      onNotify?.(err.message || "Erro ao salvar identidade visual.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200">
        Carregando identidade visual...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center text-lg font-bold text-slate-900">
            <Palette className="h-5 w-5 mr-2 text-rose-600" />
            Identidade Visual do Estabelecimento
          </CardTitle>
          <CardDescription>
            Personalize o nome, logomarca e cores exibidos na interface do totem.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Nome do Estabelecimento *
              </label>
              <Input
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Ex: Burger Express IFES"
                required
                className="border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                URL da Logomarca (Opcional)
              </label>
              <Input
                value={logoUrl}
                onChange={(e) => {
                  setLogoUrl(e.target.value);
                  setLogoError(false);
                }}
                placeholder="https://exemplo.com/logo.png"
                className="border-slate-300"
              />
              {logoError && (
                <p className="text-xs text-amber-700 mt-1 flex items-center font-medium">
                  <AlertTriangle className="h-3.5 w-3.5 mr-1 shrink-0" />
                  Não foi possível carregar a imagem desta URL. O totem usará o ícone padrão com segurança.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Cor Primária
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value.toUpperCase())}
                    className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <Input
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value.toUpperCase())}
                    maxLength={7}
                    className="font-mono text-sm border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Cor Secundária
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value.toUpperCase())}
                    className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <Input
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value.toUpperCase())}
                    maxLength={7}
                    className="font-mono text-sm border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div
              className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                contrastOk
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-amber-50 border-amber-200 text-amber-800"
              }`}
            >
              <span className="flex items-center font-medium">
                {contrastOk ? (
                  <CheckCircle2 className="h-4 w-4 mr-1.5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 mr-1.5 text-amber-600" />
                )}
                Contraste WCAG (Botão Primário): {contrastRatio.toFixed(2)}:1
              </span>
              <span className="font-bold">{contrastOk ? "Aprovado (≥ 4.5:1)" : "Abaixo de 4.5:1"}</span>
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="w-full h-11 bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              <Save className="h-4 w-4 mr-1.5" />
              {saving ? "Salvando..." : "Salvar Identidade Visual"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Preview em tempo real */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900">
            Pré-visualização no Totem
          </CardTitle>
          <CardDescription>
            Simulação de como o cabeçalho e os botões aparecerão para o cliente.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
            <div className="bg-white rounded-xl p-3 border border-slate-200 flex items-center space-x-3 shadow-sm">
              <div
                className="h-12 w-12 rounded-xl flex items-center justify-center overflow-hidden shrink-0"
                style={{ backgroundColor: primaryColor, color: contrastText }}
              >
                {logoUrl && !logoError ? (
                  <img
                    src={logoUrl}
                    alt={storeName}
                    onError={() => setLogoError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UtensilsCrossed className="h-6 w-6" />
                )}
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-base">{storeName || "TotemFlex"}</h4>
                <p className="text-xs text-slate-500">Autoatendimento</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <div
                className="px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
                style={{ backgroundColor: primaryColor, color: contrastText }}
              >
                Categoria Ativa
              </div>
              <div
                className="px-4 py-2 rounded-xl text-xs font-bold text-white"
                style={{ backgroundColor: secondaryColor }}
              >
                Destaque Secundário
              </div>
            </div>

            <button
              type="button"
              className="w-full h-12 rounded-xl font-extrabold text-sm shadow"
              style={{ backgroundColor: primaryColor, color: contrastText }}
            >
              Ver Carrinho • R$ 35,00
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
