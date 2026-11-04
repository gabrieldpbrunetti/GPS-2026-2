# 📋 Relatório de Execução e Evidências — Incremento TF-01

**Identificação**: TF-01 — Manutenção básica de produtos  
**Data**: 04/11/2026  
**Prioridade**: P1  
**Status**: Implementado e Testado (Aguardando Aceite da Equipe)

---

## 1. Escopo Entregue

- [x] Cadastrar produto com nome, preço, descrição, foto e disponibilidade inicial.
- [x] Atribuição automática da categoria de demonstração padrão ("Lanches & Combos (Demonstração)").
- [x] Listar e consultar produtos no painel administrativo com filtros rápidos por status (Todos, Ativos, Inativos) e busca por texto.
- [x] Editar dados do produto (nome, preço, descrição, imagem, disponibilidade) com persistência imediata.
- [x] Alternância rápida de disponibilidade através de Switch touch/clique.
- [x] Desativação sem exclusão física (Soft Delete) preservando histórico do item no banco de dados.
- [x] Persistência em banco relacional via FastAPI e SQLAlchemy 2.0 assíncrono.
- [x] Frontend moderno em React + Vite + TypeScript + Tailwind CSS + shadcn/ui em **Modo Claro Exclusivo** com paleta pré-definida (`apps/frontend/PALETTE.md`).

---

## 2. Registro das Verificações (Critérios de Aceitação)

| ID | Verificação | Resultado | Evidência Técnica |
|---|---|---|---|
| **T01** | Cadastrar produto válido e consultar valores salvos | **APROVADO** | `test_t01_cadastrar_produto_valido_e_consultar` — Retorno 201 com ID, preço `27.50` persistido e verificado via `GET /admin/products/{id}`. |
| **T02** | Editar nome/preço/disponibilidade e consultar novamente | **APROVADO** | `test_t02_editar_nome_preco_disponibilidade` — Atualização via `PUT` com sucesso e verificação de integridade no `GET`. |
| **T03** | Desativar sem exclusão física e preservar registro | **APROVADO** | `test_t03_desativar_sem_exclusao_fisica` — Marcado como `is_deleted=True, is_available=False`, removido da lista ativa pública, mas mantido fisicamente no banco (`include_deleted=True`). |
| **T04** | Reabrir a aplicação e confirmar persistência | **APROVADO** | `test_t04_reabertura_e_confirmacao_de_persistencia` — Conexão nova / nova sessão confirma que os dados foram persistidos no disco/banco. |
| **T05** | Recusar dados inválidos conforme regras documentadas | **APROVADO** | `test_t05_recusar_dados_invalidos` — Rejeição com HTTP 422 para preço negativo (`-10.00`), preço zero (`0.00`), nome vazio (`"   "`) e nome curto (`"A"`). |

---

## 3. Como Executar

### 3.1 Backend (FastAPI)
```bash
# A partir da raiz do monorepo:
apps/backend/.venv/Scripts/python -m uvicorn apps.backend.app.main:app --reload --port 8000
```
Swagger UI disponível em: `http://localhost:8000/docs`

### 3.2 Frontend (Admin React + shadcn/ui)
```bash
cd apps/frontend
npm run dev
```
Painel administrativo disponível em: `http://localhost:5173`

### 3.3 Executar Testes Automatizados
```bash
apps/backend/.venv/Scripts/python -m pytest apps/backend/tests -v
```
