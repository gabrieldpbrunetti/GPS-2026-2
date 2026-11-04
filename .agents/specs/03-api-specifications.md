# 🔌 Especificação 03: Contratos e Especificação da API REST (FastAPI)

Esta especificação define os endpoints da API HTTP, convenções de status code, schemas de entrada/saída e validações do **TotemFlex**.

---

## 1. Convenções Globais

- **Prefixo de Rota**: `/api/v1`
- **Formato**: JSON (`application/json; charset=utf-8`)
- **Tratamento de Erros**:
  ```json
  {
    "detail": "Descrição amigável do erro",
    "error_code": "ITEM_UNAVAILABLE",
    "timestamp": "2026-11-04T17:45:00Z"
  }
  ```
- **Idempotência**: O endpoint `POST /api/v1/orders` exige o header `X-Idempotency-Key` ou campo `idempotency_key` no body para evitar duplicidade de pedidos em redes instáveis.

---

## 2. Endpoints do Totem (Cliente)

### 2.1 Configurações Visuais
- `GET /api/v1/settings/public`
  - **Descrição**: Retorna o nome da loja, URL da logo, paleta de cores primária/secundária para renderização dinâmica no Totem.
  - **Status 200**:
    ```json
    {
      "store_name": "Burger Express IFES",
      "logo_url": "/assets/logo.png",
      "primary_color": "#E11D48",
      "secondary_color": "#0F172A",
      "banner_url": null
    }
    ```

### 2.2 Catálogo do Totem
- `GET /api/v1/catalog`
  - **Descrição**: Retorna todas as categorias ativas com seus respectivos produtos e adicionais disponíveis.
  - **Status 200**:
    ```json
    [
      {
        "id": 1,
        "name": "Burgers",
        "icon": "burger",
        "display_order": 1,
        "products": [
          {
            "id": 10,
            "name": "Duplo Bacon Cheddar",
            "description": "2 hambúrgueres bovinos 120g, fatias de cheddar e bacon",
            "image_url": "https://images.unsplash.com/...",
            "base_price": 28.50,
            "is_available": true,
            "modifiers": [
              {
                "id": 101,
                "name": "Bacon Extra",
                "group_name": "Adicionais",
                "price": 4.00,
                "is_available": true
              }
            ]
          }
        ]
      }
    ]
    ```

### 2.3 Criação de Pedido
- `POST /api/v1/orders`
  - **Descrição**: Registra um novo pedido originado no totem.
  - **Payload (Request)**:
    ```json
    {
      "customer_name": "Gabriel",
      "idempotency_key": "c3b88b0a-7389-4e78-9844-48249826a798",
      "payment_method": "COUNTER",
      "notes": "Sem guardanapo plástico",
      "items": [
        {
          "product_id": 10,
          "quantity": 2,
          "notes": "Sem cebola",
          "modifier_ids": [101]
        }
      ]
    }
    ```
  - **Regra de Negócio (Service)**:
    - O backend recalcula o valor real consultando o banco (`(28.50 + 4.00) * 2 = 65.00`).
    - Valida se algum produto ou adicional está com `is_available = false`.
    - Se a `idempotency_key` já existir, retorna o pedido existente sem recriar (Status 200).
  - **Resposta 201 (Created)**:
    ```json
    {
      "id": "8b08d4b3-d254-4eb9-923f-e8b20141f176",
      "order_number": 105,
      "customer_name": "Gabriel",
      "status": "RECEIVED",
      "total_amount": 65.00,
      "created_at": "2026-11-04T17:45:10Z"
    }
    ```

---

## 3. Endpoints Administrativos & Cozinha

### 3.1 Gestão de Configurações
- `PUT /api/v1/admin/settings`
  - Atualiza as informações da loja e paleta de cores.

### 3.2 Gestão de Catálogo (CRUD)
- `POST /api/v1/admin/categories`
- `PUT /api/v1/admin/categories/{id}`
- `DELETE /api/v1/admin/categories/{id}`
- `POST /api/v1/admin/products`
- `PUT /api/v1/admin/products/{id}`
- `PATCH /api/v1/admin/products/{id}/availability` (Toggle rápido de esgotado/disponível)

### 3.3 Gestão e Fila de Pedidos (Kanban)
- `GET /api/v1/admin/orders?status=RECEIVED,IN_PREPARATION,READY`
  - Retorna a lista de pedidos ativos para o quadro Kanban da cozinha.
- `PATCH /api/v1/admin/orders/{id}/status`
  - Payload: `{"status": "IN_PREPARATION"}`
  - Transições válidas:
    - `RECEIVED` -> `IN_PREPARATION` ou `CANCELLED`
    - `IN_PREPARATION` -> `READY` ou `CANCELLED`
    - `READY` -> `COMPLETED`
