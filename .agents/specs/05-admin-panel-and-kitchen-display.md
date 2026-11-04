# 👨‍🍳 Especificação 05: Painel Administrativo e Fila de Pedidos (KDS)

Esta especificação define o painel de gestão para gerentes e operadores da cozinha do **TotemFlex**.

---

## 1. Módulos do Painel Administrativo

1. **Gestão de Identidade Visual (`/admin/settings`)**:
   - Edição do nome do restaurante.
   - Seleção da cor primária e secundária (com color picker e preview em tempo real de como o totem ficará).
   - Definição da logo.
2. **Gestão de Cardápio e Estoque (`/admin/catalog`)**:
   - Gestão de categorias (reordenar por drag-and-drop ou botões de prioridade).
   - Gestão de produtos (preço, imagem, descrição, adicionais permitidos).
   - **Interruptor de Esgotamento Imediato**: Switch simples para ativar/desativar produtos ou adicionais em caso de falta de estoque no meio do expediente.
3. **Painel de Pedidos da Cozinha - KDS (`/admin/orders`)**:
   - Quadro estilo Kanban horizontal projetado para monitores de cozinha.

---

## 2. Especificação do Kanban de Pedidos (KDS)

O quadro de pedidos é visualizado em 4 colunas verticais horizontais lado a lado:

```
+----------------------------------------------------------------------------------------------------+
| TOP: Painel de Pedidos - TotemFlex | Total de Pedidos Hoje: 42 | [Filtrar] | [Modo Tela Cheia KDS] |
+------------------+------------------+------------------+-------------------------------------------+
| RECEBIDO (3)     | EM PREPARO (2)   | PRONTO (1)       | CONCLUÍDO (Recentemente)                  |
+------------------+------------------+------------------+-------------------------------------------+
| [CARD PEDIDO]    | [CARD PEDIDO]    | [CARD PEDIDO]    | [CARD PEDIDO]                             |
| Pedido #105      | Pedido #103      | Pedido #101      | Pedido #099                               |
| Cliente: Gabriel | Cliente: Enzo    | Cliente: Kaio    | Cliente: Maria                            |
| Há 2 minutos     | Há 8 minutos     | Há 14 minutos    | Finalizado às 14:30                       |
|                  |                  |                  |                                           |
| Itens:           | Itens:           | Itens:           | Total: R$ 45,00                           |
| 2x X-Bacon       | 1x Smash Burger  | 2x Batata Frita  |                                           |
|  - Queijo Extra  |  - Sem picles    |                  |                                           |
| 1x Coca Zero     | 1x Suco Laranja  |                  |                                           |
|                  |                  |                  |                                           |
| [ Iniciar ]      | [ Marcar Pronto ]| [ Concluir ]     |                                           |
+------------------+------------------+------------------+-------------------------------------------+
```

### 2.1 Ações do KDS
- **Avanço de Status com 1 Toque**: Cada card possui um botão de transição principal.
- **Alertas Visuais por Tempo**:
  - Pedidos com mais de 10 minutos na coluna `RECEBIDO` ganham borda amarela de atenção.
  - Pedidos com mais de 15 minutos ganham borda vermelha de urgência.
- **Áudio Opcional**: Sinal sonoro curto ao receber um novo pedido via Totem.
