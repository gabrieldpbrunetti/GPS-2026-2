# 📱 Especificação 04: Interface Vertical do Totem (Portrait Kiosk UI/UX)

Esta especificação define a arquitetura visual, layout e ergonomia de toque para a interface de autoatendimento em formato **Vertical (Portrait)**, seguindo os padrões de quiosques modernos do setor gastronômico.

---

## 1. Princípios da Interface Vertical do Totem

1. **Orientação Vertical (Portrait - Proporção 9:16)**:
   - Resolução alvo de exibição física: $1080 \times 1920$ (Full HD Vertical).
   - Ergonomia adaptada para telas sensíveis ao toque com altura ajustada ao alcance dos braços.
   - Em visualização desktop/laptop widescreen, a interface é centralizada em uma moldura de totem vertical realista.

2. **Touch-First Ergonomics**:
   - Áreas de clique (Touch Targets) $\ge 48\text{px}$, idealmente entre $56\text{px}$ e $64\text{px}$ para botões de ação principal.
   - Espaçamento confortável entre itens para toque tátil sem erros.
   - Contraste WCAG 2.2 Nível AA ($\ge 4.5:1$).

---

## 2. Diagrama de Layout da Tela Vertical do Totem

```
+-------------------------------------------------------------+
| TOP BAR: [Logo] TotemFlex | "Totem Vertical"    [Atualizar] |
| Subtítulo: "Toque na tela para escolher seus produtos"      |
+-------------------------------------------------------------+
| CATEGORY CAROUSEL:                                          |
| [ (Icon) Burgers (3) ]  [ (Icon) Bebidas (4) ]  [ Sobremesas]
+-------------------------------------------------------------+
| MAIN FEED (Scroll Vertical de Produtos):                    |
|                                                             |
| +---------------------------+ +---------------------------+ |
| | [Foto Produto 1]          | | [Foto Produto 2]          | |
| | [DISPONÍVEL]              | | [ESGOTADO]                | |
| | X-Bacon Artesanal         | | Smash Burger Simples      | |
| | Pão brioche e queijo      | | 1 carne 90g com cheddar   | |
| | Preço: R$ 32,90           | | Preço: R$ 22,00           | |
| | [ Botão: Ver ]            | | [ Indisponível ]          | |
| +---------------------------+ +---------------------------+ |
|                                                             |
| +---------------------------+ +---------------------------+ |
| | [Foto Produto 3]          | | [Foto Produto 4]          | |
| | [DISPONÍVEL]              | | [DISPONÍVEL]              | |
| | Batata Frita Rústica      | | Onion Rings Crocantes     | |
| | Porção média 250g         | | Anéis empanados           | |
| | Preço: R$ 16,50           | | Preço: R$ 18,00           | |
| | [ Botão: Ver ]            | | [ Botão: Ver ]            | |
| +---------------------------+ +---------------------------+ |
+-------------------------------------------------------------+
| FOOTER: [• Totem Online]                        Hora: 14:30 |
+-------------------------------------------------------------+
```
