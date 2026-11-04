import { useState, useEffect } from "react";
import { Monitor, Settings, ArrowLeftRight } from "lucide-react";
import { AdminProductsPage } from "./pages/AdminProductsPage";
import { TotemKioskPage } from "./pages/TotemKioskPage";

export function App() {
  // Inicializa o modo via hash, query param ou padrão "totem"
  const [currentMode, setCurrentMode] = useState<"totem" | "admin">(() => {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get("mode");
    if (modeParam === "admin") return "admin";
    if (modeParam === "totem") return "totem";
    if (window.location.hash === "#admin") return "admin";
    return "totem";
  });

  const toggleMode = (mode: "totem" | "admin") => {
    setCurrentMode(mode);
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    window.history.pushState({}, "", url.toString());
  };

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode");
      if (mode === "admin" || mode === "totem") {
        setCurrentMode(mode);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* SELETOR DE MODO FLUTUANTE DISCRETO (Para alternar entre Visão Totem e Painel Admin) */}
      <aside 
        aria-label="Controle de visualização do protótipo"
        className="fixed bottom-4 right-4 z-50 flex items-center bg-slate-900/90 text-white backdrop-blur-md rounded-full p-1.5 shadow-2xl border border-slate-700 select-none text-xs"
      >
        <button
          onClick={() => toggleMode("totem")}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full font-semibold transition-all ${
            currentMode === "totem"
              ? "bg-rose-600 text-white shadow"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>Totem (Horizontal)</span>
        </button>

        <span className="text-slate-600 px-1">
          <ArrowLeftRight className="h-3 w-3" />
        </span>

        <button
          onClick={() => toggleMode("admin")}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full font-semibold transition-all ${
            currentMode === "admin"
              ? "bg-rose-600 text-white shadow"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Painel Admin</span>
        </button>
      </aside>

      {/* RENDERIZAÇÃO DO MÓDULO CORRENTE */}
      {currentMode === "totem" ? <TotemKioskPage /> : <AdminProductsPage />}
    </div>
  );
}

export default App;
