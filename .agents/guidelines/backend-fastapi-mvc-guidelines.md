# 🐍 Diretrizes de Engenharia: Backend FastAPI (MVC + Services)

Este documento estabelece as regras e padrões de arquitetura para a API FastAPI do **TotemFlex**.

---

## 1. Padrão Arquitetural MVC + Services

O backend deve seguir rigorosamente a divisão de responsabilidades:

```
[Cliente HTTP / Totem / Admin]
             |
             v
   [ 1. Controllers (Routers) ]  <-- FastAPI APIRouter, validação de rota e DTO de entrada
             |
             v
     [ 2. Services Layer ]       <-- Regras de negócio puras, cálculos de preços, validações
             |
             v
   [ 3. Repositories Layer ]     <-- Consultas e transações assíncronas no PostgreSQL
             |
             v
   [ 4. Models (Database) ]      <-- Entidades SQLAlchemy 2.0
             |
             v
    [ 5. Views / Schemas ]       <-- Pydantic V2 Schemas serializados de volta para o cliente
```

---

## 2. Regras por Camada

### 2.1 Controllers (`app/controllers/`)
- Mapeiam verbos e rotas HTTP (`@router.get`, `@router.post`, etc.).
- Utilizam anotações de tipo estritas com Pydantic v2.
- Injetam instâncias de `Service` via `Depends(get_order_service)`.
- **PROIBIDO**: Escrever consultas diretas de banco de dados (`select(...)`, `session.execute(...)`) dentro dos controllers.
- **PROIBIDO**: Colocar lógica de cálculo de preço ou regra de negócio dentro do controller.

### 2.2 Services (`app/services/`)
- Classes Python puras que concentram a lógica de negócio (ex: `OrderService`, `CatalogService`).
- Lançam exceções de negócio customizadas (ex: `ProductOutOfStockException`, `InvalidStatusTransitionException`) que são capturadas por exception handlers globais e convertidas em códigos HTTP apropriados (`400`, `404`, `409`, `422`).
- Recalculam e conferem no banco os preços unitários e adicionais de cada item enviado pelo carrinho do totem para garantir que o cliente não possa adulterar valores no frontend.

### 2.3 Repositories (`app/repositories/`)
- Recebem a sessão assíncrona do SQLAlchemy (`AsyncSession`).
- Encapsulam queries assíncronas com `await session.scalars(...)`, `session.add(...)`, etc.
- Isolam a forma como os dados são consultados ou persistidos.

### 2.4 Models (`app/models/`)
- Declarados usando SQLAlchemy 2.0 `Mapped[...]` e `mapped_column(...)`.
- Nomes de tabelas em snake_case e plural (ex: `products`, `orders`).
- Chaves estrangeiras com índices explícitos para garantir performance.

### 2.5 Schemas (`app/schemas/`)
- Modelos Pydantic V2 (`BaseModel` com `model_config = ConfigDict(from_attributes=True)`).
- Separação clara entre:
  - `*Create` (dados recebidos na criação).
  - `*Update` (campos opcionais na alteração).
  - `*Response` (dados retornados publicamente ao cliente).
