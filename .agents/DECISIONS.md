# 🏛️ Registros de Decisões de Arquitetura (ADRs)

Este documento registra as decisões técnicas fundamentais tomadas para o **TotemFlex**, justificativas, alternativas consideradas e impactos práticos.

---

## ADR-001: Estrutura em Monorepo

### Status: Aprovado
### Contexto
O projeto abrange uma aplicação web cliente para o Totem e um painel de administração, além de uma API REST em Python (FastAPI) e infraestrutura de banco de dados PostgreSQL.

### Decisão
Organizar o repositório como um **Monorepo**:
```text
gps-2026-2/
├── .agents/              # Especificações e governança SDD
├── apps/
│   ├── backend/          # API FastAPI (MVC + Services)
│   └── frontend/         # Aplicação Web (Totem Horizontal + Admin com shadcn/ui)
├── docker/               # Arquivos e configurações Docker
├── docker-compose.yml    # Orquestração do ambiente completo (Postgres + Apps)
└── README.md
```

### Consequências
- **Positivas**: Versionamento atômico, simplificação de branches e pull requests na equipe de 4 estudantes, documentação centralizada e execução orquestrada com um único `docker compose up`.
- **Mitigações**: Manter scripts de CI e ambientes virtuais/dependências isolados dentro de cada subpasta (`apps/backend`, `apps/frontend`).

---

## ADR-002: Seleção da Stack Frontend (React + Vite + TypeScript + Tailwind CSS + shadcn/ui)

### Status: Aprovado
### Contexto
O usuário especificou: *"E o frontend pode escolher a stack, mas quero que use shadCN. Como é um totem, toda a interface tem de ser na horizontal."*

### Comparativo e Justificativa

| Critério | Opção A: Next.js (App Router / SSR) | Opção B (Escolhida): React + Vite + TS + Tailwind + shadcn/ui (SPA) |
|---|---|---|
| **Ambiente de Execução** | Servidor Node.js intermediário + cliente. | Aplicação estática pura servida diretamente via Nginx / servidor local. |
| **Comportamento Totem (Kiosk)** | Complexidade de hidratação e SSR desnecessária para um terminal físico contínuo. | Resposta instantânea, zero overhead de SSR, ideal para modo quiosque em fullscreen contínuo. |
| **shadcn/ui & Tailwind** | Total suporte. | Total suporte nativo com Radix UI primitives e customização Tailwind. |
| **Performance e Bundle** | Servidor Node.js em background consumindo memória. | Ultra leve, hot-reload instantâneo com Vite (esbuild/rollup), distribuição simples. |
| **Resiliência a Queda de Rede** | Se o servidor Node cair, nada renderiza. | O bundle cliente fica em cache no browser local do totem; lida graciosamente com reconexão à API. |

### Decisão
Adotar **React 19 / 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui** como frontend unificado em `apps/frontend/`.
- **Roteamento**: `react-router-dom` gerenciando rotas dedicadas:
  - `/totem`: Tela de autoatendimento horizontal (Landscape layout) em tela cheia.
  - `/admin`: Painel administrativo com gestão de cardápio, identidade visual e pedidos em tempo real.
- **Gerenciamento de Estado**:
  - `zustand`: Gerenciamento do carrinho do totem, personalizações selecionadas e temporizador de inatividade.
  - `@tanstack/react-query`: Cache de requisições, sincronização com a API FastAPI e invalidação automática.
- **UI & Componentes**: `shadcn/ui` (botões, diálogos/modais de personalização, cards, gavetas, badges de status, inputs acessíveis).

---

## ADR-003: Arquitetura do Backend (FastAPI em MVC com Camada de Services)

### Status: Aprovado
### Contexto
O usuário instruiu: *"Faça o backend em FastAPI no estilo MVC com services."*

### Decisão
Estruturar o backend sob uma arquitetura limpa de 4 camadas:
1. **Controllers (Routers / View-Endpoints)**:
   - Recebem as requisições HTTP, definem rotas, tags OpenAPI e status HTTP.
   - Validam a entrada via Pydantic Schemas e delegam toda lógica aos Services.
2. **Services (Business Logic Layer)**:
   - Encapsulam as regras de negócio puras (ex: validação de itens esgotados, cálculo de adicionais, verificação de idempotência para evitar pedidos duplicados, transição válida de status).
   - Não lidam com objetos HTTP diretos (`Request`/`Response`).
3. **Models (Domain & Database Entities)**:
   - Classes SQLAlchemy 2.0 mapeando tabelas relacionais do PostgreSQL.
4. **Views / Schemas (Presentation Layer)**:
   - DTOs Pydantic (Request, Response, Update) que formatam e serializam os dados consumidos pela API.
5. **Repositories (Persistence Layer)**:
   - Isolamento de queries SQLAlchemy com sessões assíncronas (`AsyncSession`).

---

## ADR-004: Design System Kiosk Horizontal (Landscape Orientation)

### Status: Aprovado
### Contexto
O usuário especificou: *"Como é um totem, toda a interface tem de ser na horizontal."*

### Decisão
Toda a interface do cliente (`/totem`) será projetada **estritamente para formato horizontal / paisagem** (Aspect Ratio 16:9 / 16:10, resolução padrão $1920 \times 1080$).
- **Estrutura de 3 Colunas Horizontais na Tela**:
  - **Coluna Esquerda (Navegação de Categorias)**: Lista vertical ou barra de ícones grandes para alternar categorias (Hambúrgueres, Bebidas, Sobremesas, Combos).
  - **Coluna Central (Grid de Produtos)**: Grid espaçoso de produtos com fotos grandes, títulos nítidos, preço em destaque e botões de toque com altura mínima de $56\text{px}$.
  - **Coluna Direita (Resumo Fixo do Carrinho & Checkout)**: Carrinho sempre visível lateralmente, permitindo ao usuário ver o pedido sendo montado em tempo real sem precisar alternar entre páginas.
- **Modais de Customização**: Modais amplos horizontais (Split screen: Imagem/Info à esquerda, Adicionais e Opções à direita).
- **Acessibilidade Touch**: Alvos de toque amplos ($\ge 48\text{px}$, recomendado $56\text{px}$ a $64\text{px}$), contraste de texto WCAG AA ($\ge 4.5:1$).

---

## ADR-005: Banco de Dados PostgreSQL no Docker

### Status: Aprovado
### Contexto
O sistema requer persistência transacional para itens de catálogo, configurações da loja e histórico de pedidos.

### Decisão
Utilizar **PostgreSQL 16** containerizado via `docker-compose.yml`:
- Porta exposta: `5432`.
- Persistência: Volume nomeado Docker (`postgres_data`).
- Conexão assíncrona: `asyncpg` via SQLAlchemy 2.0.
- Migrações: Gerenciadas via `Alembic`.

---

## ADR-006: Privacidade, Sessão e LGPD no Totem

### Status: Aprovado
### Decisão
- O totem não exigirá cadastro, senha ou CPF obrigatório.
- Para identificação no balcão, é solicitado opcionalmente apenas um "Primeiro Nome" ou apelido, além do número de comanda gerado automaticamente.
- Após o envio do pedido, a tela exibe a confirmação por 15 segundos e reinicia automaticamente o estado do carrinho.
- Em caso de inatividade (ex: 60 segundos sem toque), um diálogo de alerta de 10 segundos é disparado; se não houver resposta, o carrinho é cancelado e limpo.
