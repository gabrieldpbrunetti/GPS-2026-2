import pytest
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from apps.backend.app.main import app
from apps.backend.app.core.database import init_db

@pytest.fixture(autouse=True)
async def setup_database():
    await init_db()

@pytest.mark.asyncio
async def test_tf04_calculo_carrinho_com_adicionais_e_observacoes():
    """TF-04: adicionar produto com adicionais e observação controlada e calcular subtotais/total."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Criar adicional
        mod_res = await client.post("/api/v1/admin/modifiers", json={
            "name": "Queijo Cheddar Extra",
            "group_name": "Adicionais",
            "price": 3.50,
            "is_available": True
        })
        mod_id = mod_res.json()["id"]

        # 2. Criar produto associado ao adicional
        prod_res = await client.post("/api/v1/admin/products", json={
            "name": "Burger Personalizado TF-04",
            "base_price": 25.00,
            "is_available": True,
            "modifier_ids": [mod_id]
        })
        prod_id = prod_res.json()["id"]

        # 3. Preview do carrinho com quantidade 2 + adicional + observação controlada
        preview_res = await client.post("/api/v1/totem/cart/preview", json={
            "items": [
                {
                    "product_id": prod_id,
                    "quantity": 2,
                    "modifier_ids": [mod_id],
                    "controlled_notes": ["Sem cebola", "Molho à parte"]
                }
            ]
        })
        assert preview_res.status_code == 200, preview_res.text
        data = preview_res.json()
        assert data["total_items"] == 2
        # (25.00 + 3.50) * 2 = 57.00
        assert Decimal(str(data["total_amount"])) == Decimal("57.00")
        assert data["items"][0]["controlled_notes"] == ["Sem cebola", "Molho à parte"]
        assert data["items"][0]["modifier_names"] == ["Queijo Cheddar Extra"]

@pytest.mark.asyncio
async def test_tf04_impedir_quantidades_invalidas_e_itens_indisponiveis():
    """TF-04: impedir quantidades inválidas, observações não permitidas e itens/adicionais indisponíveis."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Criar adicional indisponível
        mod_unavail = (await client.post("/api/v1/admin/modifiers", json={
            "name": "Molho Trufado Esgotado",
            "group_name": "Molhos",
            "price": 5.00,
            "is_available": False
        })).json()

        # Criar produto disponível com adicional indisponível
        prod_avail = (await client.post("/api/v1/admin/products", json={
            "name": "Burger Disponível",
            "base_price": 20.00,
            "is_available": True,
            "modifier_ids": [mod_unavail["id"]]
        })).json()

        # Criar produto indisponível
        prod_unavail = (await client.post("/api/v1/admin/products", json={
            "name": "Burger Esgotado",
            "base_price": 20.00,
            "is_available": False
        })).json()

        # 1. Quantidade inválida (0)
        r_qty0 = await client.post("/api/v1/totem/cart/preview", json={
            "items": [{"product_id": prod_avail["id"], "quantity": 0}]
        })
        assert r_qty0.status_code == 422

        # 2. Produto indisponível
        r_unavail_prod = await client.post("/api/v1/totem/cart/preview", json={
            "items": [{"product_id": prod_unavail["id"], "quantity": 1}]
        })
        assert r_unavail_prod.status_code == 422

        # 3. Adicional indisponível
        r_unavail_mod = await client.post("/api/v1/totem/cart/preview", json={
            "items": [{"product_id": prod_avail["id"], "quantity": 1, "modifier_ids": [mod_unavail["id"]]}]
        })
        assert r_unavail_mod.status_code == 422

        # 4. Observação não controlada/inválida
        r_bad_note = await client.post("/api/v1/totem/cart/preview", json={
            "items": [{"product_id": prod_avail["id"], "quantity": 1, "controlled_notes": ["Texto livre arbitrário"]}]
        })
        assert r_bad_note.status_code == 422
