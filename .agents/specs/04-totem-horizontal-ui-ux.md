# 🖥️ Especificação 04: Interface Horizontal do Totem (Landscape UI/UX)

Esta especificação define a arquitetura visual, layout e ergonomia de toque para a interface de autoatendimento, que deve ser **exclusivamente horizontal (Landscape)**.

---

## 1. Princípios da Interface Horizontal do Totem

1. **Orientação Obrigatória (Landscape First & Only)**:
   - Resolução alvo: $1920 \times 1080$ (Full HD 16:9) e adaptável a telas $16:10$ ou $4:3$ horizontais.
   - **Proibição de Layout Mobile Vertical**: A tela não deve quebrar ou colapsar em padrão de smartphone estreito com scroll vertical infinito de página única.
   - Todo o fluxo do pedido (escolha, customização, visualização de itens e envio) deve caber de forma intuitiva no campo visual horizontal do usuário.

2. **Touch-First Ergonomics**:
   - Áreas de clique (Touch Targets) $\ge 48\text{px}$, idealmente entre $56\text{px}$ e $64\text{px}$ para botões de ação principal.
   - Espaçamento mínimo de $12\text{px}$ a $16\text{px}$ entre botões vizinhos para evitar toques acidentais.
   - Tipografia ampliada: Títulos $\ge 24\text{px}$, preços $\ge 20\text{px}$, texto auxiliar $\ge 16\text{px}$.
   - Contraste WCAG 2.2 Nível AA ($\ge 4.5:1$).

---

## 2. Diagrama de Layout da Tela Principal do Totem (Landscape 3-Colunas)

```
+---------------------------------------------------------------------------------------------------------------------------------+
| TOP BAR: [Logo da Loja]  TotemFlex | "Toque para pedir"                           [Idioma / Acessibilidade]  [Relógio / Modo Demo] |
+----------------------------------+-------------------------------------------------------------+--------------------------------+
| COLUNA ESQUERDA (20% W)          | COLUNA CENTRAL (55% W)                                      | COLUNA DIREITA (25% W)         |
| Menu Lateral de Categorias       | Vitrine de Produtos (Grid Horizontal/Vertical Scrollável)  | Resumo Fixo do Carrinho        |
|                                  |                                                             |                                |
| +------------------------------+ | +---------------------------+ +---------------------------+ | +----------------------------+ |
| | [Ícone] Combos & Ofertas     | | | [Foto Produto 1]          | | [Foto Produto 2]          | | | Seu Pedido (3 itens)       | |
| +------------------------------+ | | X-Bacon Artesanal         | | Smash Burger Simples      | | |----------------------------| |
| | [Ícone] Hambúrgueres (Ativo) | | | R$ 32,90                  | | R$ 22,00                  | | | 1x X-Bacon Duplo  R$ 36,90 | |
| +------------------------------+ | | [ Botão: Adicionar / Ver ]| | [ Botão: Adicionar / Ver ]| | |    + Queijo Extra          | |
| | [Ícone] Bebidas & Sucos      | | +---------------------------+ +---------------------------+ | |    - Sem Cebola            | |
| +------------------------------+ |                                                             | | 1x Coca-Cola Zero   R$  7,00 | |
| | [Ícone] Acompanhamentos      | | +---------------------------+ +---------------------------+ | | 1x Batata Média     R$ 14,00 | |
| +------------------------------+ | | [Foto Produto 3]          | | [Foto Produto 4]          | | |----------------------------| |
| | [Ícone] Sobremesas           | | | Batata Frita Rústica      | | Onion Rings Crocantes     | | | Subtotal:         R$ 57,90 | |
| +------------------------------+ | | R$ 16,50                  | | R$ 18,00                  | | | Taxa/Desconto:     R$  0,00 | |
|                                  | | [ Botão: Adicionar / Ver ]| | [ Botão: Adicionar / Ver ]| | | TOTAL:            R$ 57,90 | |
|                                  | +---------------------------+ +---------------------------+ | +----------------------------+ |
|                                  |                                                             | | [ BOTAO GIGANTE VERDE:     | |
|                                  |                                                             | |   AVANÇAR / REVISAR ]      | |
|                                  |                                                             | | [ Cancelar / Limpar Tudo ] | |
+----------------------------------+-------------------------------------------------------------+--------------------------------+
| FOOTER: [Ajuda / Chamar Atendente]                                                 Tempo de Sessão: 0:45 | "TotemFlex Autoatendimento" |
+---------------------------------------------------------------------------------------------------------------------------------+
```

---

## 3. Especificação dos Componentes da Tela Horizontal

### 3.1 Coluna 1: Navegação por Categorias (Sidebar Esquerdo)
- Largura fixa ou proporcional (~20% do viewport).
- Lista vertical de botões grandes com ícone representativo e texto legível.
- O item ativo recebe destaque com a cor primária configurada na loja (`store_settings.primary_color`).
- Ao tocar na categoria, o grid central rola suavemente ou atualiza os produtos imediatamente.

### 3.2 Coluna 2: Vitrine e Grid de Produtos (Centro)
- Largura (~55% do viewport).
- Grid de 2 a 3 colunas de produtos por linha.
- Cada card de produto possui:
  - Imagem do prato com proporção 16:9 ou 4:3.
  - Título em negrito e descrição sucinta.
  - Preço formatado com destaque (`R$ XX,XX`).
  - Badge visual "Esgotado" caso `is_available = false`, com opacidade reduzida e botão desabilitado.
  - Botão de ação direta "Adicionar" ou "Personalizar".

### 3.3 Coluna 3: Carrinho Persistente (Sidebar Direito)
- Largura (~25% do viewport).
- Vantagem da tela horizontal: **O cliente nunca perde a visibilidade do total e dos itens escolhidos.**
- Lista scrollável de itens selecionados, mostrando:
  - Nome do produto e preço base.
  - Lista de adicionais e remoções selecionadas.
  - Controles de quantidade `[-] [ 1 ] [+]` com dimensões mínimas de $48 \times 48\text{px}$.
  - Botão de lixeira para remover o item.
- Rodapé do carrinho:
  - Valor total destacado em tamanho grande.
  - Botão principal de checkout: "Finalizar Pedido" (com contraste e destaque vibrante).

---

## 4. Modais Horizontais

### 4.1 Modal de Personalização do Produto
- Disparado ao tocar em um item personalizável.
- Layout horizontal bipartido (Split Horizontal Dialog):
  - **Lado Esquerdo (40%)**: Foto grande do produto, nome, descrição detalhada e valor base.
  - **Lado Direito (60%)**: Grupos de adicionais e opções com checkboxes e radios touch (`h-12 w-12`), campo de observação rápida e controle de quantidade final.
  - Botão inferior: "Confirmar e Adicionar ao Pedido (R$ XX,XX)".

### 4.2 Modal de Revisão & Envio
- Resumo em tela cheia horizontal.
- Divisão em duas colunas:
  - **Coluna 1**: Tabela de conferência dos itens e valor.
  - **Coluna 2**: Campo para "Seu Nome (opcional)" para chamada na comanda, seleção do método de pagamento simulado ("No Balcão", "Pix") e grande botão "Confirmar e Imprimir Comanda".

### 4.3 Modal de Alerta de Inatividade (Proteção de Sessão)
- Acionado após 60s sem nenhum toque no totem.
- Card central com overlay escurecido:
  - *"Você ainda está aí?"*
  - Contagem regressiva visível: *"Sua sessão será encerrada em 10 segundos..."*
  - Botão touch enorme: *"Continuar Pedido"* (reseta o timer).
  - Se zerar: limpa o carrinho e volta para o estado inicial.
