import pytest
from httpx import AsyncClient, ASGITransport
from apps.backend.app.main import app
from apps.backend.app.core.database import init_db

@pytest.fixture(autouse=True)
async def setup_database():
    await init_db()

@pytest.mark.asyncio
async def test_tf07_alterar_e_consultar_identidade_visual():
    """TF-07: alterar nome, logomarca e cores no painel e refletir na rota pública."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Atualiza identidade visual no painel
        update_res = await client.put("/api/v1/admin/settings", json={
            "store_name": "Burger IFES Express",
            "logo_url": "https://example.com/logo.png",
            "primary_color": "#2563EB",
            "secondary_color": "#1E293B"
        })
        assert update_res.status_code == 200, update_res.text
        updated = update_res.json()
        assert updated["store_name"] == "Burger IFES Express"
        assert updated["primary_color"] == "#2563EB"

        # 2. Nova sessão consulta /settings/public e confirma persistência
        transport2 = ASGITransport(app=app)
        async with AsyncClient(transport=transport2, base_url="http://test") as client2:
            pub_res = await client2.get("/api/v1/settings/public")
            assert pub_res.status_code == 200
            pub = pub_res.json()
            assert pub["store_name"] == "Burger IFES Express"
            assert pub["logo_url"] == "https://example.com/logo.png"
            assert pub["primary_color"] == "#2563EB"

        # 3. Restaura padrão limpo
        await client.put("/api/v1/admin/settings", json={
            "store_name": "TotemFlex",
            "logo_url": None,
            "primary_color": "#E11D48",
            "secondary_color": "#0F172A"
        })

@pytest.mark.asyncio
async def test_tf07_rejeitar_cor_invalida_ou_nome_vazio():
    """TF-07: validar formato hexadecimal de cores e nome obrigatório."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r_bad_color = await client.put("/api/v1/admin/settings", json={
            "store_name": "Minha Loja",
            "primary_color": "azul",
            "secondary_color": "#0F172A"
        })
        assert r_bad_color.status_code == 422

        r_bad_name = await client.put("/api/v1/admin/settings", json={
            "store_name": "   ",
            "primary_color": "#E11D48",
            "secondary_color": "#0F172A"
        })
        assert r_bad_name.status_code == 422
