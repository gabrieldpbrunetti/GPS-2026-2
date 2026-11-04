import pytest
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from apps.backend.app.main import app
from apps.backend.app.core.database import init_db

@pytest.fixture(autouse=True)
async def setup_database():
    """Garante banco e categoria padrão antes dos testes."""
    await init_db()

@pytest.mark.asyncio
async def test_t06_exibir_produtos_persistidos_no_totem():
    """T06: exibir os produtos persistidos com nome/preço corretos."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Cadastra produto pelo painel admin
        prod_payload = {
            "name": "Smash Burger Duplo Totem",
            "description": "2x carnes 90g com queijo cheddar derretido",
            "base_price": 24.90,
            "is_available": True
        }
        create_res = await client.post("/api/v1/admin/products", json=prod_payload)
        assert create_res.status_code == 201
        created_id = create_res.json()["id"]

        # Consulta no endpoint do Totem
        totem_res = await client.get("/api/v1/totem/catalog")
        assert totem_res.status_code == 200
        catalog = totem_res.json()
        assert len(catalog) > 0

        # Verifica se o produto está presente na categoria com nome e preço exatos
        found_prod = None
        for cat in catalog:
            for p in cat["products"]:
                if p["id"] == created_id:
                    found_prod = p
                    break
        assert found_prod is not None
        assert found_prod["name"] == "Smash Burger Duplo Totem"
        assert Decimal(str(found_prod["base_price"])) == Decimal("24.90")
        assert found_prod["is_available"] is True

@pytest.mark.asyncio
async def test_t07_editar_no_painel_e_refazer_consulta_no_totem():
    """T07: editar no painel, refazer a consulta no totem e confirmar alteração."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Cria produto original
        create_res = await client.post("/api/v1/admin/products", json={
            "name": "Suco de Uva Integral",
            "base_price": 8.00,
            "is_available": True
        })
        product_id = create_res.json()["id"]

        # 2. Edita nome e preço no painel admin
        update_res = await client.put(f"/api/v1/admin/products/{product_id}", json={
            "name": "Suco de Uva Especial da Serra",
            "base_price": 10.50
        })
        assert update_res.status_code == 200

        # 3. Refaz a consulta no Totem e confirma alteração
        totem_res = await client.get("/api/v1/totem/catalog")
        assert totem_res.status_code == 200
        catalog = totem_res.json()

        updated_prod = None
        for cat in catalog:
            for p in cat["products"]:
                if p["id"] == product_id:
                    updated_prod = p
                    break
        assert updated_prod is not None
        assert updated_prod["name"] == "Suco de Uva Especial da Serra"
        assert Decimal(str(updated_prod["base_price"])) == Decimal("10.50")

@pytest.mark.asyncio
async def test_t08_desativar_no_painel_e_confirmar_indisponibilidade():
    """T08: desativar no painel e confirmar indisponibilidade na seleção do totem."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Cria produto ativo
        create_res = await client.post("/api/v1/admin/products", json={
            "name": "Torta Holandesa Fatia",
            "base_price": 14.00,
            "is_available": True
        })
        product_id = create_res.json()["id"]

        # 2. Desativa disponibilidade (Esgotado) no painel
        patch_res = await client.patch(f"/api/v1/admin/products/{product_id}/availability", json={
            "is_available": False
        })
        assert patch_res.status_code == 200
        assert patch_res.json()["is_available"] is False

        # 3. Consulta no totem e confirma que está marcado como is_available = False
        totem_res = await client.get("/api/v1/totem/catalog")
        assert totem_res.status_code == 200
        catalog = totem_res.json()

        totem_prod = None
        for cat in catalog:
            for p in cat["products"]:
                if p["id"] == product_id:
                    totem_prod = p
                    break
        assert totem_prod is not None
        assert totem_prod["is_available"] is False  # O totem desabilita a seleção para itens indisponíveis

        # 4. Caso o produto seja desativado com exclusão lógica (delete)
        await client.delete(f"/api/v1/admin/products/{product_id}")
        totem_after_delete = await client.get("/api/v1/totem/catalog")
        deleted_found = False
        for cat in totem_after_delete.json():
            for p in cat["products"]:
                if p["id"] == product_id:
                    deleted_found = True
        assert deleted_found is False, "Produto soft-deleted não deve constar no cardápio do totem"

@pytest.mark.asyncio
async def test_t09_consultar_catalogo_vazio_sem_travamento():
    """T09: consultar catálogo vazio sem travamento."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        totem_res = await client.get("/api/v1/totem/catalog")
        assert totem_res.status_code == 200
        data = totem_res.json()
        assert isinstance(data, list)
        # Mesmo se houver categorias com 0 produtos ou nenhuma categoria, responde lista válida sem erro 500

@pytest.mark.asyncio
async def test_t10_simular_indisponibilidade_e_recuperacao():
    """T10: simular indisponibilidade de rota/dados e recuperação após nova tentativa."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Rota inexistente simula falha/indisponibilidade
        res_fail = await client.get("/api/v1/totem/unexistent-route")
        assert res_fail.status_code == 404

        # Nova tentativa na rota correta recupera com sucesso
        res_ok = await client.get("/api/v1/totem/catalog")
        assert res_ok.status_code == 200
        assert isinstance(res_ok.json(), list)
