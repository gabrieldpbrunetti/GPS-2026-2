# 🎨 Paleta de Cores Pré-definida (Painel Administrativo)

> **Regra Obrigatória**: O Painel Administrativo opera **exclusivamente em Modo Claro (Light Mode)**. Todas as superfícies, textos e contrastes devem seguir os valores definidos nesta tabela para manter consistência visual, sobriedade e alto contraste.

---

## 1. Cores Primárias e da Marca (Food-Service / Appetite)

| Token | Hex | Tailwind Utility | Aplicação |
|---|---|---|---|
| **Primary Base** | `#E11D48` | `rose-600` | Botões de ação principal ("Novo Produto", "Salvar"), destaques e tabs ativas. |
| **Primary Hover** | `#BE123C` | `rose-700` | Estado de hover em botões primários. |
| **Primary Soft** | `#FFE4E6` | `rose-100` | Badges sutis, fundos de seleção e ícones da marca. |
| **Primary Foreground**| `#FFFFFF` | `white` | Texto sobre superfícies primárias. |

---

## 2. Superfícies e Fundos (Neutros Claros)

| Token | Hex | Tailwind Utility | Aplicação |
|---|---|---|---|
| **App Background** | `#F8FAFC` | `slate-50` | Fundo geral da página administrativa. |
| **Surface / Card** | `#FFFFFF` | `white` | Fundo de cartões, modais, tabelas e popups. |
| **Surface Alt / Muted**| `#F1F5F9` | `slate-100` | Cabeçalhos de tabelas, inputs e áreas secundárias. |
| **Border Default** | `#E2E8F0` | `slate-200` | Divisórias, bordas de tabelas e campos de formulário. |
| **Border Focused** | `#CBD5E1` | `slate-300` | Bordas ativas ou selecionadas. |

---

## 3. Tipografia e Conteúdo

| Token | Hex | Tailwind Utility | Aplicação |
|---|---|---|---|
| **Text Heading** | `#0F172A` | `slate-900` | Títulos principais, nomes de produtos e preços em destaque. |
| **Text Body** | `#334155` | `slate-700` | Parágrafos, valores de tabelas e labels de formulário. |
| **Text Muted** | `#64748B` | `slate-500` | Descrições secundárias, placeholders e timestamps. |

---

## 4. Cores de Estado e Disponibilidade

| Estado | Cor Hex | Tailwind Badge | Aplicação no Módulo de Produtos |
|---|---|---|---|
| **Disponível (Ativo)** | `#16A34A` / `#DCFCE7` | `bg-emerald-100 text-emerald-800 border-emerald-200` | Produto ativo e disponível para pedidos. |
| **Desativado (Inativo)**| `#DC2626` / `#FEE2E2` | `bg-rose-100 text-rose-800 border-rose-200` | Produto desativado (preservado no histórico). |
| **Atenção / Alerta** | `#D97706` / `#FEF3C7` | `bg-amber-100 text-amber-800 border-amber-200` | Avisos de formulário e confirmação de desativação. |
