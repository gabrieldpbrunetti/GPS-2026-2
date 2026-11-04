# 🤖 .agents - Contexto do Projeto e Especificações (SDD)

Este diretório contém toda a base de conhecimento, especificações funcionais e técnicas, regras arquiteturais e diretrizes de desenvolvimento orientadas por especificação (**Spec-Driven Development - SDD**) para guiar o desenvolvimento do **TotemFlex**.

Qualquer agente ou desenvolvedor deve consultar estes documentos antes de planejar ou executar qualquer tarefa.

---

## 📂 Estrutura de Documentos

| Arquivo / Diretório | Descrição |
|---|---|
| [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) | Visão geral do projeto, integrantes, premissas, restrições e objetivos mensuráveis do MVP acadêmico. |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Arquitetura geral do monorepo, FastAPI (MVC + Services), PostgreSQL Docker e Frontend. |
| [`DECISIONS.md`](./DECISIONS.md) | Registros de Decisões de Arquitetura (ADRs), incluindo a escolha da stack frontend e UI horizontal. |
| [`specs/`](./specs/) | Especificações detalhadas de requisitos, modelo de dados, contratos de API e UX/UI. |
| [`specs/01-functional-requirements.md`](./specs/01-functional-requirements.md) | Requisitos funcionais, EAP e escopo IN/OUT. |
| [`specs/02-domain-and-data-model.md`](./specs/02-domain-and-data-model.md) | Modelo relacional, entidades (PostgreSQL) e regras de integridade. |
| [`specs/03-api-specifications.md`](./specs/03-api-specifications.md) | Contratos RESTful, endpoints, payloads e ciclo de vida dos pedidos. |
| [`specs/04-totem-horizontal-ui-ux.md`](./specs/04-totem-horizontal-ui-ux.md) | Especificação detalhada da interface horizontal (Landscape), alvos de toque e fluxo do cliente. |
| [`specs/05-admin-panel-and-kitchen-display.md`](./specs/05-admin-panel-and-kitchen-display.md) | Especificação do painel administrativo, gestão de cardápio e kanban de pedidos. |
| [`specs/06-quality-and-testing-plan.md`](./specs/06-quality-and-testing-plan.md) | Metas de qualidade, usabilidade, acessibilidade (WCAG), privacidade (LGPD) e testes. |
| [`guidelines/`](./guidelines/) | Padrões de codificação e regras de engenharia para backend, frontend e agentes. |
| [`guidelines/backend-fastapi-mvc-guidelines.md`](./guidelines/backend-fastapi-mvc-guidelines.md) | Padrão MVC + Services no FastAPI, injeção de dependências e SQLAlchemy assíncrono. |
| [`guidelines/frontend-shadcn-kiosk-guidelines.md`](./guidelines/frontend-shadcn-kiosk-guidelines.md) | Padrões React, Tailwind CSS, shadcn/ui e regras de layout horizontal. |
| [`guidelines/agent-execution-rules.md`](./guidelines/agent-execution-rules.md) | Regras operacionais para agentes de IA (não quebrar escopo, testes contínuos, fidelidade ao SDD). |
