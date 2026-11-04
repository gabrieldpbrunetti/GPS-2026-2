import pytest
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from apps.backend.app.main import app
from apps.backend.app.core.database import init_db

@pytest.fixture(autouse=True)
async def setup_database():
    """Garante banco e categoria de demonstração antes de cada teste."""
    await init_db()

@pytest.mark.asyncio
async def test_t01_cadastrar_produto_valido_e_consultar():
    """T01: cadastrar produto válido e consultar valores salvos."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Cadastrar produto válido
        payload = {
            "name": "X-Burger Artesanal TF01",
            "description": "Pão brioche, hambúrguer 160g e queijo prato",
            "base_price": 27.50,
            "is_available": True
        }
        response = await client.post("/api/v1/admin/products", json=payload)
        assert response.status_code == 201, response.text
        data = response.json()
        product_id = data["id"]
        assert data["name"] == "X-Burger Artesanal TF01"
        assert Decimal(str(data["base_price"])) == Decimal("27.50")
        assert data["is_available"] is True
        assert data["is_deleted"] is False
        assert data["category_id"] is not None

        # 2. Consultar produto por ID
        get_res = await client.get(f"/api/v1/admin/products/{product_id}")
        assert get_res.status_code == 200
        get_data = get_res.json()
        assert get_data["id"] == product_id
        assert get_data["name"] == "X-Burger Artesanal TF01"
        assert Decimal(str(get_data["base_price"])) == Decimal("27.50")

@pytest.mark.asyncio
async def test_t02_editar_nome_preco_disponibilidade():
    """T02: editar nome/preço/disponibilidade e consultar novamente."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Cria produto base
        create_res = await client.post("/api/v1/admin/products", json={
            "name": "Batata Frita Padrão",
            "base_price": 12.00,
            "is_available": True
        })
        assert create_res.status_code == 201
        product_id = create_res.json()["id"]

        # Edita nome, preço e disponibilidade
        update_res = await client.put(f"/api/v1/admin/products/{product_id}", json={
            "name": "Batata Rústica Especial com Alecrim",
            "base_price": 18.90,
            "is_available": False
        })
        assert update_res.status_code == 200
        updated = update_res.json()
        assert updated["name"] == "Batata Rústica Especial com Alecrim"
        assert Decimal(str(updated["base_price"])) == Decimal("18.90")
        assert updated["is_available"] is False

        # Consulta novamente para conferir persistência da edição
        check_res = await client.get(f"/api/v1/admin/products/{product_id}")
        assert check_res.status_code == 200
        check_data = check_res.json()
        assert check_data["name"] == "Batata Rústica Especial com Alecrim"
        assert Decimal(str(check_data["base_price"])) == Decimal("18.90")
        assert check_data["is_available"] is False

@pytest.mark.asyncio
async def test_t03_desativar_sem_exclusao_fisica():
    """T03: desativar sem exclusão física e preservar registro no histórico."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Cria produto
        create_res = await client.post("/api/v1/admin/products", json={
            "name": "Refrigerante Cola Lata",
            "base_price": 6.50,
            "is_available": True
        })
        product_id = create_res.json()["id"]

        # Executa desativação via DELETE
        del_res = await client.delete(f"/api/v1/admin/products/{product_id}")
        assert del_res.status_code == 200
        del_data = del_res.json()
        assert del_data["is_deleted"] is True
        assert del_data["is_available"] is False

        # Verifica se o produto NÃO aparece na listagem ativa padrão
        active_list_res = await client.get("/api/v1/admin/products")
        active_products = active_list_res.json()
        active_ids = [p["id"] for p in active_products]
        assert product_id not in active_ids

        # Verifica se o produto continua preservado fisicamente ao consultar com include_deleted=True
        full_list_res = await client.get("/api/v1/admin/products?include_deleted=true")
        all_ids = [p["id"] for p in full_list_res.json()]
        assert product_id in all_ids

@pytest.mark.asyncio
async def test_t04_reabertura_e_confirmacao_de_persistencia():
    """T04: reabrir a aplicação (novo cliente HTTP e sessão) e confirmar persistência."""
    transport1 = ASGITransport(app=app)
    product_id = None

    # Primeira "sessão" da aplicação
    async with AsyncClient(transport=transport1, base_url="http://test") as client1:
        res = await client1.post("/api/v1/admin/products", json={
            "name": "Suco de Laranja Natural 500ml",
            "base_price": 9.00,
            "is_available": True
        })
        assert res.status_code == 201
        product_id = res.json()["id"]

    # Simula nova inicialização / nova conexão cliente
    transport2 = ASGITransport(app=app)
    async with AsyncClient(transport=transport2, base_url="http://test") as client2:
        check_res = await client2.get(f"/api/v1/admin/products/{product_id}")
        assert check_res.status_code == 200
        data = check_res.json()
        assert data["id"] == product_id
        assert data["name"] == "Suco de Laranja Natural 500ml"
        assert Decimal(str(data["base_price"])) == Decimal("9.00")

@pytest.mark.asyncio
async def test_t05_recusar_dados_invalidos():
    """T05: recusar dados inválidos conforme regras documentadas pela implementação."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Preço negativo
        res1 = await client.post("/api/v1/admin/products", json={
            "name": "Produto Preço Negativo",
            "base_price": -10.00
        })
        assert res1.status_code == 422

        # Preço zero
        res2 = await client.post("/api/v1/admin/products", json={
            "name": "Produto Grátis Não Permitido",
            "base_price": 0.00
        })
        assert res2.status_code == 422

        # Nome vazio / somente espaços
        res3 = await client.post("/api/v1/admin/products", json={
            "name": "   ",
            "base_price": 15.00
        })
        assert res3.status_code == 422

        # Nome curto demais (< 2 caracteres)
        res4 = await client.post("/api/v1/admin/products", json={
            "name": "A",
            "base_price": 15.00
        })
        assert res4.status_code == 422
