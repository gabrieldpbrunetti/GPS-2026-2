# 🎨 Diretrizes de Engenharia: Frontend Kiosk (React + shadcn/ui)

Este documento estabelece as diretrizes de desenvolvimento para o frontend do **TotemFlex**, com foco no modo totem horizontal e painel administrativo.

---

## 1. Padrões de Interface Horizontal (Landscape)

1. **Estrutura de Viewport Não Quebrável**:
   - O container principal da rota `/totem` deve utilizar `h-screen w-screen overflow-hidden flex flex-row`.
   - Não utilizar classes que escondam o menu ou o carrinho para transformar em gaveta colapsável de smartphone (ex: evitar `md:hidden`, `sm:flex-col`). O totem opera sempre na horizontal.
2. **Distribuição Proporcional das 3 Colunas**:
   - Coluna 1 (Categorias): `w-1/5 min-w-[220px] max-w-[280px]`
   - Coluna 2 (Catálogo central): `flex-1 overflow-y-auto p-6`
   - Coluna 3 (Carrinho fixo): `w-1/4 min-w-[320px] max-w-[420px]`
3. **Ergonomia e Alvos de Toque (Touch Targets)**:
   - Botões principais de adição, avanço e confirmação devem ter altura mínima `h-14` ($56\text{px}$) ou `h-16` ($64\text{px}$).
   - Ícones e botões de incremento/decremento `+` e `-` com no mínimo `min-w-[48px] min-h-[48px]`.
   - Tipografia clara, legível a 1 metro de distância do totem.

---

## 2. Uso do shadcn/ui e Tailwind

- Usar componentes do shadcn/ui instalados via CLI (`components/ui/`):
  - `Button`, `Dialog`, `Card`, `Badge`, `ScrollArea`, `RadioGroup`, `Checkbox`, `Separator`, `Input`.
- Customização temática através de variáveis CSS dinâmicas ou classes Tailwind:
  - As cores primária e secundária vindas da rota `GET /api/v1/settings/public` são injetadas nas variáveis CSS root ou classes customizadas, permitindo que o restaurante mude sua cor sem rebuild da aplicação.
- Transições suaves e responsividade ao toque:
  - Feedback visual imediato ao toque (`active:scale-95 transition-transform`).

---

## 3. Gestão de Estado e Sessão

- **Carrinho (`useCartStore`)**:
  - Implementado com `zustand`.
  - Armazena a lista de itens, adicionais selecionados, observações e calcula o subtotal de forma reativa.
- **Temporizador de Inatividade (`useInactivityTimer`)**:
  - Escuta eventos globais de toque (`touchstart`, `mousedown`, `pointerdown`).
  - Dispara alerta após 60 segundos de silêncio; encerra e zera a sessão se não houver interação após mais 10 segundos.
- **Cache e Sincronização**:
  - `@tanstack/react-query` gerencia as consultas de catálogo e envio de pedidos.
