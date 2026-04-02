from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import whales, graph, prices, alerts, watchlist, ai
from api.websocket import router as ws_router
from models.database import init_db
from ingestion.scheduler import start_scheduler
from config import settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting CryptoWhale Intelligence...")
    await init_db()
    await start_scheduler()
    logger.info("System ready. Watching the whales 🐋")
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="CryptoWhale Intelligence API",
    description="Real-time whale wallet tracker with AI-powered market intelligence",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(whales.router, prefix="/api/v1/whales", tags=["Whales"])
app.include_router(graph.router, prefix="/api/v1/graph", tags=["Graph"])
app.include_router(prices.router, prefix="/api/v1/prices", tags=["Prices"])
app.include_router(alerts.router, prefix="/api/v1/alerts", tags=["Alerts"])
app.include_router(watchlist.router, prefix="/api/v1/watchlist", tags=["Watchlist"])
app.include_router(ai.router, prefix="/api/v1/ai", tags=["AI"])
app.include_router(ws_router)


@app.get("/health")
async def health():
    return {"status": "alive", "service": "CryptoWhale Intelligence"}
