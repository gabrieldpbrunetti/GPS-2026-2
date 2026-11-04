# 📋 Contexto do Projeto: TotemFlex

## 1. Identificação Geral
- **Projeto**: TotemFlex - Sistema de autoatendimento personalizável para restaurantes e lanchonetes.
- **Disciplina**: Gerência de Projetos de Software (2026/2).
- **Instituição**: Instituto Federal do Espírito Santo (IFES) - Bacharelado em Sistemas de Informação.
- **Grupo**: Totem
- **Integrantes & Papéis**:
  - **Gabriel de Paula Brunetti**: Gerente de Projeto (Coordenação, integração, controle, comunicação, revisão).
  - **Enzo Hubner**: Front-end & UX/UI (Protótipo, acessibilidade, catálogo visual, interface do totem).
  - **Heitor Lima Peixoto**: Back-end & Arquitetura (Modelagem, API FastAPI, persistência PostgreSQL, regras de negócio).
  - **Kaio Marroque**: DevOps, Infraestrutura & Qualidade (Docker, CI/CD, testes automatizados, documentação técnica).

---

## 2. Visão do Produto & Resumo Executivo
O **TotemFlex** é um MVP de software configurável voltado a restaurantes e lanchonetes com atendimento presencial. O sistema resolve gargalos operacionais (filas, erros de anotação de pedidos e lentidão na atualização de cardápio) fornecendo:
1. **Interface de Autoatendimento em Modo Totem Horizontal (Landscape)**:
   - Consulta rápida ao cardápio com categorias e busca.
   - Customização de produtos (adicionais, remoção de ingredientes, observações controladas).
   - Carrinho persistente em tela horizontal e revisão detalhada de itens/valores.
   - Envio de pedido sem fricção, gerando código de acompanhamento único.
2. **Painel Administrativo & Operacional**:
   - Customização de identidade visual básica (nome do restaurante, logomarca, cores principais).
   - Gestão de catálogo (CRUD de categorias, itens, adicionais, preços e disponibilidade imediata).
   - Painel de pedidos em tempo real com fluxo de status (`Recebido` -> `Em preparo` -> `Pronto` -> `Concluído`).

---

## 3. Metas Mensuráveis de Sucesso (Validação da Semana 15)
Em teste moderado com pelo menos **10 participantes externos** à equipe usando cenário padronizado:
- **Taxa de conclusão autônoma**: $\ge 80\%$ (concluir pedido sem intervenção/ajuda de terceiros).
- **Tempo mediano de conclusão**: $\le 3\text{ minutos}$.
- **Exatidão de pedidos**: $\ge 90\%$ dos pedidos registrados exatamente conforme a intenção/escolha do usuário.

---

## 4. Limites de Escopo (Fronteiras Claras do MVP)

### ✅ Escopo IN (O que SERÁ construído)
- **Totem**: Interface exclusivamente em modo horizontal (Landscape 16:9 / 1080p touch-friendly).
- **Personalização Visual Básica**: Aplicação dinâmica de cores da marca, logotipo e nome na tela do totem.
- **Catálogo & Estoque Básico**: Criação, edição, preços, adicionais e controle de disponibilidade (esgotado).
- **Gestão de Pedidos**: Identificador curto amigável (ex: `#101`), discriminação de adicionais, cálculo de totais, cancelamento e transição de status.
- **Tratamento de Sessão & Privacidade (LGPD)**: Sem necessidade de cadastro de cliente, coleta estrita e limpeza imediata da sessão após envio ou inatividade (timeout de totem).
- **Prevenção de Duplicidade**: Idempotência no envio de pedidos.

### ❌ Escopo OUT (Excluído deliberadamente)
- Fabricação ou homologação de hardware físico (gabinete de totem, pinpad, sensores, impressora térmica serial/USB). A exibição ocorre em tela sensível ao toque ou simulada via browser em modo horizontal.
- Processamento financeiro real (sem maquininha de cartão real, sem integração direta com adquirentes ou gateways bancários; pagamento é simulado ou marcado como "Pagar no balcão / Pix no caixa").
- Emissão fiscal (sem NFC-e / SAT / homologação SEFAZ).
- Delivery, geolocalização e login/cadastro de clientes finais.
- Algoritmos de recomendação por Inteligência Artificial ou múltiplos estabelecimentos multi-tenant complexos.
- Suporte comercial 24x7 ou SLA corporativo.

---

## 5. Premissas e Restrições Técnicas
- **Orientação Obrigatória**: Modo **Horizontal / Paisagem** (Landscape) em toda a interface do totem.
- **Padrão de Backend**: FastAPI no padrão **MVC com Services** (separação rígida de camadas).
- **Banco de Dados**: PostgreSQL executando via Docker Container.
- **Frontend**: Stack moderna React com **shadcn/ui** e Tailwind CSS, componentização modular acessível (WCAG contrastes $\ge 4.5:1$, touch targets $\ge 48\text{px}$).
- **Estrutura de Repositório**: Monorepo unificado para backend, frontend e orquestração Docker.
- **Não Implementação Precoce**: O projeto deve seguir estritamente o cronograma de EAP e especificações antes de iniciar a codificação bruta.
