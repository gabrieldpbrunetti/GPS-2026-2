import pytest
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from apps.backend.app.main import app
from apps.backend.app.core.database import init_db

@pytest.fixture(autouse=True)
async def setup_database():
    await init_db()

@pytest.mark.asyncio
async def test_tf03_crud_categorias_e_desativacao():
    """TF-03: cadastrar, consultar, editar e desativar categorias sem editar banco."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Cadastrar categoria
        res_create = await client.post("/api/v1/admin/categories", json={
            "name": "Bebidas Geladas",
            "description": "Refrigerantes e sucos naturais",
            "icon": "cup-soda",
            "display_order": 2,
            "is_active": True
        })
        assert res_create.status_code == 201, res_create.text
        cat = res_create.json()
        cat_id = cat["id"]
        assert cat["name"] == "Bebidas Geladas"
        assert cat["is_active"] is True

        # 2. Editar categoria
        res_edit = await client.put(f"/api/v1/admin/categories/{cat_id}", json={
            "name": "Bebidas & Sucos",
            "display_order": 3
        })
        assert res_edit.status_code == 200
        assert res_edit.json()["name"] == "Bebidas & Sucos"

        # 3. Consultar no catálogo do totem (categoria ativa aparece)
        res_totem = await client.get("/api/v1/totem/catalog")
        assert res_totem.status_code == 200
        assert any(c["id"] == cat_id for c in res_totem.json())

        # 4. Desativar categoria
        res_del = await client.delete(f"/api/v1/admin/categories/{cat_id}")
        assert res_del.status_code == 200
        assert res_del.json()["is_active"] is False

        # 5. Categoria desativada não aparece no totem
        res_totem_after = await client.get("/api/v1/totem/catalog")
        assert all(c["id"] != cat_id for c in res_totem_after.json())

@pytest.mark.asyncio
async def test_tf03_crud_adicionais_associacao_produto_e_totem():
    """TF-03: cadastrar adicionais, associar ao produto e refletir no totem."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Cadastrar adicionais (um disponível, um indisponível)
        mod1_res = await client.post("/api/v1/admin/modifiers", json={
            "name": "Bacon Crocante Extra",
            "group_name": "Adicionais",
            "price": 4.50,
            "is_available": True
        })
        assert mod1_res.status_code == 201
        mod1_id = mod1_res.json()["id"]

        mod2_res = await client.post("/api/v1/admin/modifiers", json={
            "name": "Cebola Caramelizada",
            "group_name": "Adicionais",
            "price": 3.00,
            "is_available": False
        })
        assert mod2_res.status_code == 201
        mod2_id = mod2_res.json()["id"]

        # 2. Criar produto associado aos dois adicionais
        prod_res = await client.post("/api/v1/admin/products", json={
            "name": "Burger Gourmet TF-03",
            "base_price": 31.00,
            "is_available": True,
            "modifier_ids": [mod1_id, mod2_id]
        })
        assert prod_res.status_code == 201, prod_res.text
        prod = prod_res.json()
        assert len(prod["modifiers"]) == 2

        # 3. Consultar no totem e verificar adicionais e disponibilidade
        totem_res = await client.get("/api/v1/totem/catalog")
        assert totem_res.status_code == 200
        found_prod = None
        for cat in totem_res.json():
            for p in cat["products"]:
                if p["id"] == prod["id"]:
                    found_prod = p
                    break
        assert found_prod is not None
        mods_by_id = {m["id"]: m for m in found_prod["modifiers"]}
        assert mods_by_id[mod1_id]["is_available"] is True
        assert Decimal(str(mods_by_id[mod1_id]["price"])) == Decimal("4.50")
        assert mods_by_id[mod2_id]["is_available"] is False

        # 4. Soft delete do adicional remove-o do detalhe no totem
        del_mod = await client.delete(f"/api/v1/admin/modifiers/{mod2_id}")
        assert del_mod.status_code == 200
        totem_res_2 = await client.get("/api/v1/totem/catalog")
        for cat in totem_res_2.json():
            for p in cat["products"]:
                if p["id"] == prod["id"]:
                    assert all(m["id"] != mod2_id for m in p["modifiers"])

@pytest.mark.asyncio
async def test_tf03_validacao_dados_invalidos_categoria_e_adicional():
    """TF-03: validar rejeição de dados inválidos em categorias e adicionais."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Categoria com nome vazio
        r1 = await client.post("/api/v1/admin/categories", json={"name": "  "})
        assert r1.status_code == 422

        # Adicional com preço negativo
        r2 = await client.post("/api/v1/admin/modifiers", json={
            "name": "Molho Especial",
            "group_name": "Molhos",
            "price": -2.00
        })
        assert r2.status_code == 422

        # Produto associado a adicional inexistente
        r3 = await client.post("/api/v1/admin/products", json={
            "name": "Burger Inválido",
            "base_price": 20.00,
            "modifier_ids": [999999]
        })
        assert r3.status_code == 404
