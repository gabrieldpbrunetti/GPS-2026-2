import uuid
import pytest
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from apps.backend.app.main import app
from apps.backend.app.core.database import init_db

@pytest.fixture(autouse=True)
async def setup_database():
    await init_db()

@pytest.mark.asyncio
async def test_tf05_criar_pedido_e_persistir_composicao_exata():
    """TF-05: pedido persistido contém itens, adicionais, quantidades, observações e total corretos."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        mod = (await client.post("/api/v1/admin/modifiers", json={
            "name": "Cheddar Duplo",
            "group_name": "Adicionais",
            "price": 5.00,
            "is_available": True
        })).json()

        prod = (await client.post("/api/v1/admin/products", json={
            "name": "X-Tudo TF-05",
            "base_price": 30.00,
            "is_available": True,
            "modifier_ids": [mod["id"]]
        })).json()

        idem_key = str(uuid.uuid4())
        order_res = await client.post("/api/v1/orders", json={
            "customer_name": "Gabriel",
            "payment_method": "COUNTER",
            "idempotency_key": idem_key,
            "notes": "Para viagem",
            "items": [
                {
                    "product_id": prod["id"],
                    "quantity": 2,
                    "modifier_ids": [mod["id"]],
                    "controlled_notes": ["Sem cebola"]
                }
            ]
        })
        assert order_res.status_code == 201, order_res.text
        order = order_res.json()
        assert order["status"] == "RECEIVED"
        assert order["customer_name"] == "Gabriel"
        assert order["order_number"] >= 101
        # (30.00 + 5.00) * 2 = 70.00
        assert Decimal(str(order["total_amount"])) == Decimal("70.00")
        assert len(order["items"]) == 1
        assert order["items"][0]["quantity"] == 2
        assert order["items"][0]["controlled_notes"] == "Sem cebola"
        assert order["items"][0]["modifiers"][0]["modifier_name"] == "Cheddar Duplo"

        # Consulta direta confirma persistência
        get_res = await client.get(f"/api/v1/orders/{order['id']}")
        assert get_res.status_code == 200
        assert get_res.json()["id"] == order["id"]

@pytest.mark.asyncio
async def test_tf05_idempotencia_evita_duplicacao_em_duplo_envio():
    """TF-05: repetição de envio com mesma idempotency_key retorna o pedido existente sem duplicar."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        prod = (await client.post("/api/v1/admin/products", json={
            "name": "Refrigerante Lata TF-05",
            "base_price": 7.00,
            "is_available": True
        })).json()

        idem_key = str(uuid.uuid4())
        payload = {
            "customer_name": "Enzo",
            "payment_method": "PIX_SIMULATED",
            "idempotency_key": idem_key,
            "items": [{"product_id": prod["id"], "quantity": 1}]
        }

        res1 = await client.post("/api/v1/orders", json=payload)
        assert res1.status_code == 201
        order1 = res1.json()

        # Segundo envio simulando duplo clique / retry de rede
        res2 = await client.post("/api/v1/orders", json=payload)
        assert res2.status_code == 200
        order2 = res2.json()

        assert order1["id"] == order2["id"]
        assert order1["order_number"] == order2["order_number"]
