# 📑 Especificação 01: Requisitos Funcionais e Escopo (TotemFlex)

Esta especificação define o comportamento esperado do sistema conforme a baseline aprovada da disciplina.

---

## 1. Atores do Sistema

1. **Cliente do Totem**: Usuário anônimo presencial que consulta o cardápio no terminal horizontal, personaliza produtos, revisa o carrinho e submete o pedido.
2. **Operador / Cozinha**: Usuário que visualiza os pedidos recebidos, avança o status (`Em preparo` -> `Pronto` -> `Concluído`) e gerencia a fila.
3. **Gerente / Administrador**: Usuário que configura identidade visual (logo, cores, nome do restaurante) e gerencia o catálogo (produtos, categorias, preços, adicionais e estoque).

---

## 2. Requisitos Funcionais do Totem (Módulo Cliente - Horizontal)

- **RF-T01 - Visualização de Cardápio por Categorias**:
  - Exibir categorias em menu lateral ou abas de toque rápido.
  - Exibir produtos em cards grandes com imagem, título, descrição curta e preço base.
  - Indicar claramente itens indisponíveis ("Esgotado") desabilitando a seleção.
- **RF-T02 - Personalização de Itens**:
  - Permitir selecionar adicionais com precificação cumulativa (ex: + R$ 3,00 por Queijo Extra).
  - Permitir seleções de controle (ex: "Sem cebola", "Sem maionese").
  - Permitir campo de observação simples com teclado virtual touch-friendly ou opções pré-formatadas.
- **RF-T03 - Gestão de Carrinho Lateral Persistente**:
  - Exibir lateralmente todos os itens adicionados com seus respectivos adicionais.
  - Permitir alterar quantidade (+ / -) e remover itens individualmente.
  - Calcular e exibir subtotal e total atualizado em tempo real.
- **RF-T04 - Revisão e Finalização do Pedido**:
  - Exibir tela ou modal de confirmação com resumo completo do pedido.
  - Solicitar identificação opcional e mínima do cliente (Apenas "Primeiro Nome" ou "Número da Mesa", sem autenticação ou senhas).
  - Opção de método de pagamento simulado ("Pagar no Caixa / Balcão" ou "Pix no Totem").
- **RF-T05 - Confirmação do Pedido & Retorno**:
  - Exibir mensagem de sucesso com o número legível do pedido (ex: `#42`).
  - Timer regressivo visual de 15 segundos para retorno automático ao início.
  - Botão de toque "Novo Pedido" para limpeza imediata e atendimento ao próximo cliente.
- **RF-T06 - Proteção contra Inatividade (Kiosk Idle Timeout)**:
  - Após 60 segundos sem interação na tela, exibir aviso de inatividade com contagem regressiva de 10 segundos.
  - Caso não haja toque, esvaziar o carrinho e retornar à tela inicial sem salvar dados residuais.

---

## 3. Requisitos Funcionais do Painel Administrativo

- **RF-A01 - Gestão de Identidade Visual**:
  - Configurar nome do estabelecimento.
  - Configurar cor primária e cor secundária aplicadas dinamicamente ao tema do totem.
  - Upload ou URL do logotipo da loja.
- **RF-A02 - CRUD de Categorias**:
  - Criar, listar, editar e ordenar categorias (ex: Lanches, Bebidas, Acompanhamentos, Sobremesas).
- **RF-A03 - CRUD de Produtos e Adicionais**:
  - Criar, editar, desativar produtos.
  - Definir preço, imagem, categoria de vinculação.
  - Definir lista de adicionais disponíveis e seus preços adicionais.
  - Chave rápida de disponibilidade ("Ativo" / "Esgotado").
- **RF-A04 - Painel Operacional de Pedidos (Kanban de Cozinha)**:
  - Visualizar pedidos organizados por colunas:
    1. **Recebido**: Pedido acabou de entrar pelo totem.
    2. **Em Preparo**: Cozinha iniciou a montagem.
    3. **Pronto**: Pedido aguardando retirada pelo cliente.
    4. **Concluído**: Pedido entregue.
  - Botões de avanço de status com um único clique.
  - Atualização automática em tempo real (polling periódico ou SSE).

---

## 4. Requisitos Não Funcionais Críticos

- **RNF-01 - Orientação de Tela**: Toda a interface do totem deve ser estritamente horizontal (Landscape), sem colapso para visualização vertical de smartphone.
- **RNF-02 - Alvos de Toque (Touch Targets)**: Elementos clicáveis com dimensão mínima de $48 \times 48\text{px}$ (recomendado $56\text{px}$ a $64\text{px}$).
- **RNF-03 - Desempenho**: $P_{95} \le 2\text{ segundos}$ para requisições com 10 usuários concorrentes.
- **RNF-04 - Idempotência**: Prevenir envio duplicado de pedidos através de geração de UUID de pedido no cliente no início do checkout.
- **RNF-05 - Conformidade LGPD**: Coleta mínima, ausência de armazenamento de senhas ou dados sensíveis de pagamento; limpeza garantida após finalização.
