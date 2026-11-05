# TotemFlex 🍔🖥️
> **Sistema de Autoatendimento Personalizável para Restaurantes e Lanchonetes**  
> Projeto Prático da Disciplina de **Gerência de Projetos de Software (GPS 2026/2)**  
> **Instituto Federal do Espírito Santo (IFES)** - Bacharelado em Sistemas de Informação

---

## 👥 Equipe do Projeto (Grupo Totem)
- **Gabriel de Paula Brunetti**: Gerente do Projeto (Planejamento, coordenação, integração e controle)
- **Enzo Hubner**: Front-end & UX/UI (Interface do totem horizontal, catálogo e acessibilidade)
- **Heitor Lima Peixoto**: Back-end & Arquitetura (Modelagem de dados, API FastAPI, persistência)
- **Kaio Marroque**: DevOps & Qualidade (Docker, CI/CD, testes automatizados e segurança)

---

## 📌 Principais Diretrizes e Decisões Técnicas

1. **Interface do Totem Vertical (Portrait Kiosk)**:
   - Todo o fluxo do cliente é otimizado para quiosques sensíveis ao toque no formato vertical (Portrait 9:16 / 1080x1920, padrão McDonald's / Burger King).
   - Barra superior de categorias com rolagem touch, vitrine vertical em cards de alta ergonomia e alvos de toque $\ge 48\text{px}$.
2. **Backend em FastAPI (MVC + Services)**:
   - Arquitetura limpa com separação rigorosa de responsabilidades:
     - `Controllers`: Endpoints HTTP e contratos REST.
     - `Services`: Regras de negócio, verificação de preços, idempotência e cálculos.
     - `Repositories`: Acesso ao banco assíncrono.
     - `Models`: Entidades ORM SQLAlchemy 2.0.
     - `Schemas`: DTOs Pydantic v2 (Views).
3. **Frontend com shadcn/ui**:
   - **Stack Escolhida**: React 19/18 + Vite + TypeScript + Tailwind CSS + shadcn/ui (Radix Primitives).
   - Desacoplado, sem sobrecarga de SSR, ideal para execução contínua em modo quiosque (kiosk).
4. **Banco de Dados PostgreSQL em Docker**:
   - PostgreSQL 16 containerizado com volume persistente via `docker-compose.yml`.
5. **Spec-Driven Development (SDD) & Diretório `.agents`**:
   - Todo o contexto do projeto, requisitos, contratos de API, modelo de dados e regras de engenharia residem em [`.agents/`](./.agents/README.md).

---

## 📂 Estrutura do Monorepo

```text
gps-2026-2/
├── .agents/                 # Especificações SDD, contexto do projeto e regras de IA
│   ├── README.md            # Índice e navegação da documentação SDD
│   ├── PROJECT_CONTEXT.md   # Contexto do projeto, objetivos, premissas e restrições
│   ├── ARCHITECTURE.md      # Visão geral de arquitetura e monorepo
│   ├── DECISIONS.md         # Architecture Decision Records (ADRs)
│   ├── specs/               # Especificações detalhadas (Requisitos, BD, API, UI, Qualidade)
│   └── guidelines/          # Diretrizes para Backend, Frontend e Agentes
├── apps/
│   ├── backend/             # API FastAPI (MVC + Services) [Reservado]
│   └── frontend/            # Aplicação React + Vite + shadcn/ui [Reservado]
├── docker/
│   └── postgres/            # Scripts de inicialização e seeds
├── docker-compose.yml       # Orquestração do PostgreSQL
└── README.md
```

---

## 🚀 Como Iniciar o Banco de Dados (PostgreSQL Docker)

Para subir o banco de dados PostgreSQL containerizado:

```bash
docker compose up -d postgres
```

Para verificar o status do container e healthcheck:
```bash
docker compose ps
```

---

## 📖 Documentação Completa (SDD)

Antes de propor alterações ou implementar código, consulte os documentos em [`.agents/`](./.agents/README.md):
- [Requisitos Funcionais e Escopo IN/OUT](./.agents/specs/01-functional-requirements.md)
- [Modelo de Dados e Entidades](./.agents/specs/02-domain-and-data-model.md)
- [Especificação de Contratos de API](./.agents/specs/03-api-specifications.md)
- [Especificação da Interface Vertical do Totem](./.agents/specs/04-totem-vertical-ui-ux.md)
- [Painel Administrativo e Kanban da Cozinha](./.agents/specs/05-admin-panel-and-kitchen-display.md)
- [Plano de Qualidade e Critérios de Aceite](./.agents/specs/06-quality-and-testing-plan.md)
- [Diretrizes Backend FastAPI (MVC + Services)](./.agents/guidelines/backend-fastapi-mvc-guidelines.md)
- [Diretrizes Frontend Kiosk (shadcn/ui + Landscape)](./.agents/guidelines/frontend-shadcn-kiosk-guidelines.md)
