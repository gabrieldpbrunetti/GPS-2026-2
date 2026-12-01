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
async def test_tf06_fluxo_completo_e_transicoes_status():
    """TF-06: pedido do totem aparece no admin e avança Recebido -> Em preparo -> Pronto -> Concluído."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        mod = (await client.post("/api/v1/admin/modifiers", json={
            "name": "Molho Especial TF-06",
            "group_name": "Molhos",
            "price": 2.50,
            "is_available": True
        })).json()

        prod = (await client.post("/api/v1/admin/products", json={
            "name": "Combo Smash TF-06",
            "base_price": 28.00,
            "is_available": True,
            "modifier_ids": [mod["id"]]
        })).json()

        # Envia pedido pelo totem
        order = (await client.post("/api/v1/orders", json={
            "customer_name": "Kaio",
            "payment_method": "COUNTER",
            "idempotency_key": str(uuid.uuid4()),
            "items": [{
                "product_id": prod["id"],
                "quantity": 1,
                "modifier_ids": [mod["id"]],
                "controlled_notes": ["Molho à parte"]
            }]
        })).json()
        order_id = order["id"]

        # 1. Pedido aparece na listagem administrativa
        admin_list = await client.get("/api/v1/admin/orders")
        assert admin_list.status_code == 200
        found = next((o for o in admin_list.json() if o["id"] == order_id), None)
        assert found is not None
        assert found["order_number"] == order["order_number"]
        assert Decimal(str(found["total_amount"])) == Decimal("30.50")
        assert found["items"][0]["controlled_notes"] == "Molho à parte"

        # 2. Avança RECEIVED -> IN_PREPARATION -> READY -> COMPLETED
        for next_status in ["IN_PREPARATION", "READY", "COMPLETED"]:
            res = await client.patch(
                f"/api/v1/admin/orders/{order_id}/status",
                json={"status": next_status}
            )
            assert res.status_code == 200
            assert res.json()["status"] == next_status

        # 3. Confirma persistência após nova consulta
        check_res = await client.get(f"/api/v1/admin/orders/{order_id}")
        assert check_res.status_code == 200
        assert check_res.json()["status"] == "COMPLETED"

@pytest.mark.asyncio
async def test_tf06_rejeitar_transicao_invalida():
    """TF-06: API valida transições e recusa saltos inválidos com HTTP 422."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        prod = (await client.post("/api/v1/admin/products", json={
            "name": "Água Mineral TF-06",
            "base_price": 4.00,
            "is_available": True
        })).json()

        order = (await client.post("/api/v1/orders", json={
            "idempotency_key": str(uuid.uuid4()),
            "items": [{"product_id": prod["id"], "quantity": 1}]
        })).json()
        order_id = order["id"]

        # Pular RECEIVED -> COMPLETED diretamente deve falhar
        bad_res = await client.patch(
            f"/api/v1/admin/orders/{order_id}/status",
            json={"status": "COMPLETED"}
        )
        assert bad_res.status_code == 422

        # Status permanece intacto como RECEIVED
        check = await client.get(f"/api/v1/admin/orders/{order_id}")
        assert check.json()["status"] == "RECEIVED"
