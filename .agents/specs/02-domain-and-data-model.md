# 🗄️ Especificação 02: Modelo de Domínio e Banco de Dados (PostgreSQL)

Esta especificação define o modelo de dados relacional para persistência no PostgreSQL usando SQLAlchemy 2.0.

---

## 1. Diagrama Entidade-Relacionamento (ERD)

```mermaid
erDiagram
    STORE_SETTINGS {
        int id PK
        string store_name
        string logo_url
        string primary_color
        string secondary_color
        string banner_url
        datetime updated_at
    }

    CATEGORY {
        int id PK
        string name
        string description
        string icon
        int display_order
        boolean is_active
        datetime created_at
    }

    PRODUCT {
        int id PK
        int category_id FK
        string name
        string description
        string image_url
        decimal base_price
        boolean is_available
        int display_order
        datetime created_at
    }

    MODIFIER {
        int id PK
        string name
        string group_name
        decimal price
        boolean is_available
        datetime created_at
    }

    PRODUCT_MODIFIERS {
        int product_id PK,FK
        int modifier_id PK,FK
    }

    ORDER {
        uuid id PK
        int order_number
        string customer_name
        string status
        string payment_method
        decimal total_amount
        string notes
        string idempotency_key
        datetime created_at
        datetime updated_at
    }

    ORDER_ITEM {
        uuid id PK
        uuid order_id FK
        int product_id FK
        string product_name
        decimal unit_price
        int quantity
        decimal subtotal
        string notes
    }

    ORDER_ITEM_MODIFIER {
        uuid id PK
        uuid order_item_id FK
        string modifier_name
        decimal extra_price
    }

    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ PRODUCT_MODIFIERS : has
    MODIFIER ||--o{ PRODUCT_MODIFIERS : belongs_to
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER_ITEM ||--o{ ORDER_ITEM_MODIFIER : includes
    PRODUCT ||--o{ ORDER_ITEM : referenced_by
```

---

## 2. Dicionário de Dados das Tabelas

### 2.1 `store_settings` (Configurações e Identidade Visual)
- `id` (SERIAL, PK): Identificador único (registro único singleton `id = 1`).
- `store_name` (VARCHAR(100), NOT NULL): Nome fantasia da lanchonete/restaurante.
- `logo_url` (TEXT, NULL): URL da logomarca exibida no totem.
- `primary_color` (VARCHAR(20), NOT NULL, default: `#E11D48`): Cor primária aplicada ao totem.
- `secondary_color` (VARCHAR(20), NOT NULL, default: `#1E293B`): Cor de apoio/fundo.
- `banner_url` (TEXT, NULL): Banner ou imagem promocional de boas-vindas.
- `updated_at` (TIMESTAMP, default: `now()`): Data da última atualização.

### 2.2 `categories` (Categorias do Cardápio)
- `id` (SERIAL, PK): Identificador da categoria.
- `name` (VARCHAR(60), NOT NULL): Nome da categoria (ex: "Burgers artesanais", "Bebidas").
- `description` (TEXT, NULL): Descrição curta.
- `icon` (VARCHAR(50), NULL): Identificador de ícone Lucide (ex: "burger", "cup-soda").
- `display_order` (INT, default: 0): Posição para ordenação na tela horizontal.
- `is_active` (BOOLEAN, default: true): Visibilidade no totem.
- `created_at` (TIMESTAMP, default: `now()`).

### 2.3 `products` (Itens do Catálogo)
- `id` (SERIAL, PK): Identificador do produto.
- `category_id` (INT, FK -> `categories.id`, NOT NULL): Categoria a que pertence.
- `name` (VARCHAR(120), NOT NULL): Nome do prato/item.
- `description` (TEXT, NULL): Detalhes dos ingredientes.
- `image_url` (TEXT, NULL): Foto do produto em alta resolução.
- `base_price` (NUMERIC(10, 2), NOT NULL): Preço base em Reais (R$).
- `is_available` (BOOLEAN, default: true): Flag de estoque/disponibilidade imediata.
- `display_order` (INT, default: 0): Ordenação dentro da categoria.
- `created_at` (TIMESTAMP, default: `now()`).

### 2.4 `modifiers` & `product_modifiers` (Adicionais e Opções)
- `id` (SERIAL, PK): Identificador do adicional.
- `name` (VARCHAR(100), NOT NULL): Nome da opção (ex: "Bacon crocante duplo", "Molho especial").
- `group_name` (VARCHAR(50), NOT NULL): Grupo de agrupamento (ex: "Adicionais", "Molhos").
- `price` (NUMERIC(10, 2), default: 0.00): Valor adicional a ser somado.
- `is_available` (BOOLEAN, default: true): Disponibilidade do ingrediente.

### 2.5 `orders` (Pedidos)
- `id` (UUID, PK, default: `gen_random_uuid()`): Identificador único global.
- `order_number` (SERIAL, NOT NULL): Número sequencial amigável do dia para exibição na comanda (ex: `#101`).
- `customer_name` (VARCHAR(60), NULL): Primeiro nome informado pelo cliente no totem.
- `status` (VARCHAR(20), NOT NULL, default: `RECEIVED`):
  - `RECEIVED` (Recebido pelo sistema)
  - `IN_PREPARATION` (Em preparo na cozinha)
  - `READY` (Pronto para retirada)
  - `COMPLETED` (Entregue e encerrado)
  - `CANCELLED` (Cancelado)
- `payment_method` (VARCHAR(30), default: `COUNTER`): `COUNTER` (No balcão), `PIX_SIMULATED`, `CARD_SIMULATED`.
- `total_amount` (NUMERIC(10, 2), NOT NULL): Valor total calculado no servidor.
- `idempotency_key` (VARCHAR(64), UNIQUE, NOT NULL): Chave para evitar submissões repetidas.
- `notes` (TEXT, NULL): Observações gerais.
- `created_at` (TIMESTAMP, default: `now()`).
- `updated_at` (TIMESTAMP, default: `now()`).

### 2.6 `order_items` & `order_item_modifiers` (Itens do Pedido)
- Registro imutável do snapshot de preço do produto e dos adicionais no instante em que o pedido foi emitido.
- Garante integridade histórica caso preços de produtos mudem futuramente.
