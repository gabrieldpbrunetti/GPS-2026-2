from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apps.backend.app.core.config import settings
from apps.backend.app.core.database import init_db
from apps.backend.app.controllers.product_controller import router as product_router
from apps.backend.app.controllers.category_controller import router as category_router
from apps.backend.app.controllers.modifier_controller import router as modifier_router
from apps.backend.app.controllers.totem_controller import router as totem_router
from apps.backend.app.controllers.order_controller import router as order_router
from apps.backend.app.controllers.admin_order_controller import router as admin_order_router
from apps.backend.app.controllers.settings_controller import router as settings_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Inicialização assíncrona do banco e da categoria de demonstração
    await init_db()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuração de CORS para permitir requisições do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de Routers (Controllers)
app.include_router(product_router, prefix=settings.API_V1_STR)
app.include_router(category_router, prefix=settings.API_V1_STR)
app.include_router(modifier_router, prefix=settings.API_V1_STR)
app.include_router(totem_router, prefix=settings.API_V1_STR)
app.include_router(order_router, prefix=settings.API_V1_STR)
app.include_router(admin_order_router, prefix=settings.API_V1_STR)
app.include_router(settings_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION
    }
