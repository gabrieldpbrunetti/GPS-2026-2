# 📐 Arquitetura do Sistema - TotemFlex

Este documento especifica a visão de engenharia e a arquitetura técnica global do **TotemFlex**, detalhando o monorepo, a separação de responsabilidades e as integrações.

---

## 1. Visão Geral da Arquitetura

O sistema é desenhado como uma arquitetura cliente-servidor desacoplada, hospedada em um único repositório (Monorepo), com serviços orquestrados via Docker Compose.

```
+-----------------------------------------------------------------------------------+
|                                  MONOREPO ROOT                                    |
|                                                                                   |
|  +-------------------------------------+   +------------------------------------+  |
|  |             FRONTEND                |   |              BACKEND               |  |
|  |     (React + Vite + shadcn/ui)      |   |       (FastAPI - MVC+Services)     |  |
|  |                                     |   |                                    |  |
|  |  +-------------------------------+  |   |  +------------------------------+  |  |
|  |  |  /totem (Landscape 16:9 Kiosk)|  |   |  | Controllers (Routers)        |  |  |
|  |  +-------------------------------+  |   |  +--------------+---------------+  |  |
|  |                                     |   |                 |                  |  |
|  |  +-------------------------------+  |   |  +--------------v---------------+  |  |
|  |  |  /admin (Manager & Kanban)    |  |   |  | Services (Business Rules)    |  |  |
|  |  +-------------------------------+  |   |  +--------------+---------------+  |  |
|  |                                     |   |                 |                  |  |
|  |  +-------------------------------+  |   |  +--------------v---------------+  |  |
|  |  |  shadcn/ui + Tailwind Design  |  |   |  | Repositories (Async CRUD)    |  |  |
|  |  +-------------------------------+  |   |  +--------------+---------------+  |  |
|  +------------------+------------------+   +-----------------|------------------+  |
|                     | REST API (HTTP / JSON)                 |                     |
|                     +----------------------------------------+                     |
|                                                              | SQLAlchemy 2.0      |
|                                                              v (asyncpg)           |
|                                            +------------------------------------+  |
|                                            |             DATABASE               |  |
|                                            |      (PostgreSQL in Docker)        |  |
|                                            +------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Estrutura do Monorepo

```text
gps-2026-2/
├── .agents/                          # Governança SDD, especificações e contexto do agente
│   ├── README.md
│   ├── PROJECT_CONTEXT.md
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   ├── specs/                        # Especificações técnicas e funcionais
│   │   ├── 01-functional-requirements.md
│   │   ├── 02-domain-and-data-model.md
│   │   ├── 03-api-specifications.md
│   │   ├── 04-totem-horizontal-ui-ux.md
│   │   ├── 05-admin-panel-and-kitchen-display.md
│   │   └── 06-quality-and-testing-plan.md
│   └── guidelines/                   # Regras de código e boas práticas
│       ├── backend-fastapi-mvc-guidelines.md
│       ├── frontend-shadcn-kiosk-guidelines.md
│       └── agent-execution-rules.md
│
├── apps/
│   ├── backend/                      # API REST em FastAPI
│   │   ├── app/
│   │   │   ├── controllers/          # Endpoints HTTP / Routers
│   │   │   │   ├── admin_controller.py
│   │   │   │   ├── catalog_controller.py
│   │   │   │   ├── order_controller.py
│   │   │   │   └── settings_controller.py
│   │   │   ├── services/             # Regras de negócio puras
│   │   │   │   ├── catalog_service.py
│   │   │   │   ├── order_service.py
│   │   │   │   └── settings_service.py
│   │   │   ├── repositories/         # Acesso ao banco de dados
│   │   │   │   ├── base_repository.py
│   │   │   │   ├── catalog_repository.py
│   │   │   │   ├── order_repository.py
│   │   │   │   └── settings_repository.py
│   │   │   ├── models/               # Entidades ORM (SQLAlchemy 2.0)
│   │   │   │   ├── base.py
│   │   │   │   ├── category.py
│   │   │   │   ├── product.py
│   │   │   │   ├── modifier.py
│   │   │   │   ├── order.py
│   │   │   │   └── store_settings.py
│   │   │   ├── schemas/              # DTOs / Schemas Pydantic (Views)
│   │   │   │   ├── catalog_schema.py
│   │   │   │   ├── order_schema.py
│   │   │   │   └── settings_schema.py
│   │   │   ├── core/                 # Configuração, banco assíncrono e segurança
│   │   │   │   ├── config.py
│   │   │   │   └── database.py
│   │   │   └── main.py               # Entrada FastAPI
│   │   ├── tests/                    # Testes unitários e de integração (Pytest)
│   │   ├── alembic/                  # Migrações de schema
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   └── frontend/                     # Aplicação Web com shadcn/ui
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/               # Componentes primitivos shadcn (Button, Dialog, etc.)
│       │   │   ├── kiosk/            # Componentes específicos do totem horizontal
│       │   │   │   ├── KioskHeader.tsx
│       │   │   │   ├── CategorySidebar.tsx
│       │   │   │   ├── ProductCard.tsx
│       │   │   │   ├── ProductCustomizerModal.tsx
│       │   │   │   ├── PersistentCartSidebar.tsx
│       │   │   │   ├── CheckoutReviewModal.tsx
│       │   │   │   └── InactivityTimeoutModal.tsx
│       │   │   └── admin/            # Componentes do painel administrativo
│       │   │       ├── OrderKanbanBoard.tsx
│       │   │       ├── ProductCrudDialog.tsx
│       │   │       └── BrandThemeForm.tsx
│       │   ├── pages/
│       │   │   ├── KioskPage.tsx     # Tela do Totem (Horizontal Only)
│       │   │   ├── AdminCatalogPage.tsx
│       │   │   ├── AdminOrdersPage.tsx
│       │   │   └── AdminSettingsPage.tsx
│       │   ├── stores/               # Zustand Stores (Cart, Kiosk Session, Theme)
│       │   ├── services/             # Clientes de API Axios / Fetch com React Query
│       │   ├── lib/                  # Utilitários (ex: cn helper do shadcn)
│       │   ├── App.tsx
│       │   └── main.tsx
│       ├── package.json
│       ├── tailwind.config.js
│       ├── tsconfig.json
│       ├── vite.config.ts
│       └── Dockerfile
│
├── docker/                           # Scripts e assets de container
│   └── postgres/
│       └── init.sql                  # Seed inicial de demonstração
│
├── docker-compose.yml                # Orquestração: db (Postgres), backend, frontend
├── .gitignore
└── README.md
```

---

## 3. Fluxo de Dados de um Pedido no Totem

1. **Seleção & Customização**: O cliente toca em um produto na tela horizontal central; abre-se o modal lateral/central de adicionais e notas.
2. **Carrinho Persistente**: O item e suas escolhas são salvos no estado local do totem (`zustand`).
3. **Revisão & Confirmação**: O cliente revisa os itens, digita seu primeiro nome (opcional) e toca em "Finalizar Pedido".
4. **Envio à API**: O frontend envia `POST /api/orders` com payload validado contendo os itens, adicionais, observações e um UUID de idempotência.
5. **Processamento no Backend (FastAPI)**:
   - `OrderController` recebe e valida com `OrderCreateSchema`.
   - `OrderService` recalcula preços a partir do banco de dados (impedindo fraudes de valor do cliente), checa disponibilidade de itens e registra a transação.
   - `OrderRepository` persiste em `orders` e `order_items` no PostgreSQL.
6. **Resposta & Exibição**: O Totem recebe o número sequencial do pedido (ex: `#104`) com status `RECEBIDO`, exibe a tela de sucesso e inicia contagem de 15 segundos para resetar a sessão para o próximo cliente.
7. **Atualização Operacional**: O painel `/admin` exibe o novo pedido em tempo real na coluna "Recebido" do Kanban de cozinha.
