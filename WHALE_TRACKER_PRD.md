# 🐋 CryptoWhale Intelligence — Whale Wallet Tracker with 3D Flow Visualization
## Ultra-Detailed PRD for AI Agentic IDE Execution

> **Version:** 1.0  
> **AI Stack:** NVIDIA NIM APIs (meta/llama-3.1-405b-instruct, nvidia/llama-3.1-nemotron-70b-instruct)  
> **Target Revenue:** $5K–$15K per client deployment  
> **Target Clients:** Crypto trading firms, DeFi protocols, crypto hedge funds  
> **Build Time:** 3–5 days  

---

## 📋 TABLE OF CONTENTS

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Architecture](#2-tech-stack--architecture)
3. [Directory Structure](#3-directory-structure)
4. [Environment & Dependencies](#4-environment--dependencies)
5. [Backend — FastAPI Service](#5-backend--fastapi-service)
6. [Data Pipeline — Blockchain Ingestion](#6-data-pipeline--blockchain-ingestion)
7. [AI Intelligence Layer — NVIDIA NIM](#7-ai-intelligence-layer--nvidia-nim)
8. [Frontend — React + Three.js 3D UI](#8-frontend--reactthreejs-3d-ui)
9. [WebSocket Real-Time Layer](#9-websocket-real-time-layer)
10. [Database Schema](#10-database-schema)
11. [Alert Engine](#11-alert-engine)
12. [API Endpoints Reference](#12-api-endpoints-reference)
13. [Deployment](#13-deployment)
14. [File-by-File Implementation Guide](#14-file-by-file-implementation-guide)
15. [Testing Checklist](#15-testing-checklist)

---

## 1. PROJECT OVERVIEW

### 1.1 What It Does
**CryptoWhale Intelligence** is a real-time blockchain intelligence platform that:
- Tracks large wallet movements (>$100K) across Ethereum and Bitcoin networks
- Renders a **live 3D force-directed network graph** of wallet relationships using Three.js
- Correlates whale transactions with price action using CoinGecko data
- Uses **NVIDIA NIM LLMs** to generate natural-language market intelligence narratives
- Fires real-time alerts via WebSocket when watched wallets move

### 1.2 Core User Flow
```
Blockchain APIs (Etherscan / Blockchain.info)
        ↓
FastAPI Data Pipeline (polling + webhook)
        ↓
PostgreSQL (whale_transactions) + Redis (hot cache)
        ↓
NVIDIA NIM LLM → AI Narrative ("Whale just moved 12,000 ETH. Historically precedes dump.")
        ↓
WebSocket broadcast → React Frontend
        ↓
Three.js 3D Graph + Chart.js Price Correlation + Alert Panel
```

### 1.3 Key Differentiators
- Real-time 3D visualization (not just tables)
- AI-generated market intelligence narratives (NVIDIA NIM)
- Price correlation overlay — shows whale movement vs price within ±24h window
- Watchlist — users pin specific wallets for priority tracking
- Pattern detection — AI flags repeated pre-pump/pre-dump wallet behavior

---

## 2. TECH STACK & ARCHITECTURE

### 2.1 Full Stack
| Layer | Technology |
|-------|-----------|
| **Backend API** | Python 3.11 + FastAPI + Uvicorn |
| **Data Pipeline** | APScheduler (polling every 30s) + asyncio |
| **Database** | PostgreSQL 15 (persistent) + Redis 7 (hot cache) |
| **AI Intelligence** | NVIDIA NIM API — `nvidia/llama-3.1-nemotron-70b-instruct` |
| **WebSocket** | FastAPI WebSocket + Redis pub/sub |
| **Frontend** | React 18 + Vite + TypeScript |
| **3D Visualization** | Three.js r128 + D3-force |
| **Charts** | Chart.js 4 |
| **Styling** | Tailwind CSS + custom dark theme |
| **Deployment** | Docker Compose (dev) → Render (prod) |

### 2.2 External APIs (All Free Tier)
| API | Purpose | Rate Limit |
|-----|---------|-----------|
| Etherscan API | ETH whale transactions | 5 req/s free |
| Blockchain.info API | BTC transactions | No key needed |
| CoinGecko API | Price feeds (ETH, BTC) | 30 req/min free |
| NVIDIA NIM API | LLM intelligence narratives | Pay-per-token |

### 2.3 Architecture Diagram
```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                      │
│  ┌──────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │ 3D Force     │  │ Price Chart │  │ Alert Panel   │  │
│  │ Graph        │  │ (Chart.js)  │  │ + Watchlist   │  │
│  │ (Three.js)   │  │             │  │               │  │
│  └──────┬───────┘  └──────┬──────┘  └───────┬───────┘  │
│         └─────────────────┼─────────────────┘           │
│                     WebSocket                            │
└─────────────────────────────┬───────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────┐
│                    FASTAPI BACKEND                       │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │ REST API   │  │ WebSocket   │  │ APScheduler      │  │
│  │ /api/v1/   │  │ /ws/feed    │  │ (polling 30s)    │  │
│  └────────────┘  └─────────────┘  └──────────────────┘  │
│            │              │               │               │
│  ┌─────────▼──────────────▼───────────────▼───────────┐  │
│  │              Service Layer                          │  │
│  │  WhaleService | AIService | AlertService            │  │
│  └─────────┬──────────────────────────────────────────┘  │
└────────────┼────────────────────────────────────────────┘
             │
    ┌─────────┴─────────┐
    │                   │
┌───▼────┐         ┌────▼────┐
│  PostgreSQL │    │  Redis  │
│  (persist)  │    │ (cache) │
└─────────────┘    └─────────┘
             │
    ┌─────────┴──────────────────┐
    │   External APIs            │
    │  Etherscan | CoinGecko     │
    │  Blockchain.info           │
    │  NVIDIA NIM                │
    └────────────────────────────┘
```

---

## 3. DIRECTORY STRUCTURE

```
whale-tracker/
├── backend/
│   ├── main.py                          # FastAPI app entry point
│   ├── config.py                        # Settings (env vars, constants)
│   ├── requirements.txt
│   ├── Dockerfile
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── whales.py                # Whale data endpoints
│   │   │   ├── graph.py                 # Graph topology endpoints
│   │   │   ├── prices.py                # Price data endpoints
│   │   │   ├── alerts.py                # Alert management endpoints
│   │   │   ├── watchlist.py             # Watchlist CRUD
│   │   │   └── ai.py                    # AI narrative endpoints
│   │   └── websocket.py                 # WebSocket handler
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── whale_service.py             # Core whale tracking logic
│   │   ├── graph_service.py             # Graph topology builder
│   │   ├── price_service.py             # CoinGecko price fetcher
│   │   ├── ai_service.py                # NVIDIA NIM integration
│   │   ├── alert_service.py             # Alert detection & dispatch
│   │   └── cache_service.py             # Redis operations
│   │
│   ├── ingestion/
│   │   ├── __init__.py
│   │   ├── scheduler.py                 # APScheduler job definitions
│   │   ├── etherscan_client.py          # Etherscan API client
│   │   ├── blockchain_info_client.py    # BTC API client
│   │   └── coingecko_client.py          # CoinGecko API client
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── database.py                  # SQLAlchemy setup
│   │   ├── whale_transaction.py         # ORM model
│   │   ├── wallet.py                    # ORM model
│   │   ├── alert.py                     # ORM model
│   │   └── watchlist.py                 # ORM model
│   │
│   └── schemas/
│       ├── __init__.py
│       ├── whale.py                     # Pydantic schemas
│       ├── graph.py                     # Graph node/edge schemas
│       ├── alert.py                     # Alert schemas
│       └── ai.py                        # AI response schemas
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── index.html
│   ├── Dockerfile
│   │
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css                    # Global dark theme styles
│       │
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Sidebar.tsx          # Left sidebar: top 10 whales
│       │   │   ├── TopBar.tsx           # Live ticker + connection status
│       │   │   └── BottomPanel.tsx      # Price correlation chart
│       │   │
│       │   ├── graph/
│       │   │   ├── WhaleGraph3D.tsx     # Main Three.js canvas
│       │   │   ├── GraphControls.tsx    # Zoom/filter controls
│       │   │   ├── NodeTooltip.tsx      # On-hover wallet info
│       │   │   └── useGraphEngine.ts    # Three.js + D3-force hook
│       │   │
│       │   ├── charts/
│       │   │   ├── PriceCorrelation.tsx # Chart.js price vs whale moves
│       │   │   └── VolumeBar.tsx        # Transaction volume bars
│       │   │
│       │   ├── alerts/
│       │   │   ├── AlertFeed.tsx        # Real-time alert list
│       │   │   ├── AlertCard.tsx        # Single alert component
│       │   │   └── WatchlistPanel.tsx   # Wallet watchlist manager
│       │   │
│       │   └── ai/
│       │       └── AIInsightPanel.tsx   # NVIDIA NIM narrative display
│       │
│       ├── hooks/
│       │   ├── useWebSocket.ts          # WS connection + reconnect
│       │   ├── useWhaleData.ts          # Whale data fetching
│       │   └── usePriceData.ts          # Price feed hook
│       │
│       ├── store/
│       │   ├── whaleStore.ts            # Zustand: whale state
│       │   ├── graphStore.ts            # Zustand: graph topology
│       │   └── alertStore.ts            # Zustand: alerts
│       │
│       ├── api/
│       │   └── client.ts                # Axios instance + API calls
│       │
│       └── types/
│           ├── whale.ts
│           ├── graph.ts
│           └── alert.ts
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 4. ENVIRONMENT & DEPENDENCIES

### 4.1 `.env.example`
```env
# NVIDIA NIM
NVIDIA_API_KEY=nvapi-xxxxxxxxxxxxxxxxxxxx
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=nvidia/llama-3.1-nemotron-70b-instruct

# Blockchain APIs
ETHERSCAN_API_KEY=your_etherscan_key_here
COINGECKO_API_KEY=your_coingecko_key_here  # Optional, increases rate limit

# Database
DATABASE_URL=postgresql+asyncpg://whale:whale123@localhost:5432/whaledb
REDIS_URL=redis://localhost:6379/0

# App Config
WHALE_THRESHOLD_ETH=100        # Min ETH value to classify as whale tx
WHALE_THRESHOLD_BTC=5          # Min BTC value to classify as whale tx
POLL_INTERVAL_SECONDS=30       # Blockchain polling interval
AI_NARRATIVE_COOLDOWN=300      # Seconds between AI calls per wallet
CORS_ORIGINS=http://localhost:5173

# Security
SECRET_KEY=change-this-to-random-32-char-string
```

### 4.2 `backend/requirements.txt`
```txt
fastapi==0.111.0
uvicorn[standard]==0.29.0
sqlalchemy[asyncio]==2.0.30
asyncpg==0.29.0
alembic==1.13.1
redis[asyncio]==5.0.4
httpx==0.27.0
apscheduler==3.10.4
pydantic==2.7.1
pydantic-settings==2.2.1
python-dotenv==1.0.1
openai==1.30.1          # NVIDIA NIM uses OpenAI-compatible SDK
websockets==12.0
python-multipart==0.0.9
```

### 4.3 `frontend/package.json` (key dependencies)
```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.128.0",
    "chart.js": "^4.4.3",
    "react-chartjs-2": "^5.2.0",
    "d3-force": "^3.0.0",
    "zustand": "^4.5.2",
    "axios": "^1.7.2",
    "lucide-react": "^0.383.0",
    "clsx": "^2.1.1"
  },
  "devDependencies": {
    "typescript": "^5.4.5",
    "vite": "^5.2.11",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^3.4.4",
    "autoprefixer": "^10.4.19",
    "@types/three": "^0.128.0",
    "@types/d3-force": "^3.0.10"
  }
}
```

---

## 5. BACKEND — FASTAPI SERVICE

### 5.1 `backend/main.py` — Complete Implementation
```python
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
    lifespan=lifespan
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
```

### 5.2 `backend/config.py`
```python
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    NVIDIA_API_KEY: str
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"
    NVIDIA_MODEL: str = "nvidia/llama-3.1-nemotron-70b-instruct"
    
    ETHERSCAN_API_KEY: str
    COINGECKO_API_KEY: str = ""
    
    DATABASE_URL: str
    REDIS_URL: str = "redis://localhost:6379/0"
    
    WHALE_THRESHOLD_ETH: float = 100.0
    WHALE_THRESHOLD_BTC: float = 5.0
    POLL_INTERVAL_SECONDS: int = 30
    AI_NARRATIVE_COOLDOWN: int = 300
    
    CORS_ORIGINS: List[str] = ["http://localhost:5173"]
    SECRET_KEY: str = "change-me"
    
    class Config:
        env_file = ".env"

settings = Settings()
```

---

## 6. DATA PIPELINE — BLOCKCHAIN INGESTION

### 6.1 `backend/ingestion/etherscan_client.py`
```python
import httpx
from config import settings
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

ETHERSCAN_BASE = "https://api.etherscan.io/api"

# Known whale wallets to track (seed list — expand via AI discovery)
KNOWN_WHALE_WALLETS = [
    "0x28C6c06298d514Db089934071355E5743bf21d60",  # Binance hot wallet
    "0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549",  # Binance cold
    "0xDFd5293D8e347dFe59E90eFd55b2956a1343963D",  # Coinbase
    "0xA090e606E30bD747d4E6245a1517EbE430F0057e",  # Kraken
    "0x8315177aB297bA92A06054cE80a67Ed4DBd7ed3a",  # Arbitrum bridge
]

async def get_large_eth_transactions(min_value_eth: float = 100.0) -> List[Dict[str, Any]]:
    """
    Fetch recent large ETH transactions from Etherscan.
    Uses the 'tokentx' + 'txlist' endpoints for whale detection.
    Returns normalized transaction dicts.
    """
    transactions = []
    min_value_wei = int(min_value_eth * 1e18)
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        for wallet in KNOWN_WHALE_WALLETS:
            try:
                params = {
                    "module": "account",
                    "action": "txlist",
                    "address": wallet,
                    "startblock": 0,
                    "endblock": 99999999,
                    "page": 1,
                    "offset": 20,
                    "sort": "desc",
                    "apikey": settings.ETHERSCAN_API_KEY
                }
                resp = await client.get(ETHERSCAN_BASE, params=params)
                data = resp.json()
                
                if data.get("status") == "1":
                    for tx in data["result"]:
                        value_wei = int(tx.get("value", 0))
                        if value_wei >= min_value_wei:
                            transactions.append({
                                "hash": tx["hash"],
                                "from_address": tx["from"],
                                "to_address": tx["to"],
                                "value_eth": value_wei / 1e18,
                                "timestamp": int(tx["timeStamp"]),
                                "block_number": int(tx["blockNumber"]),
                                "chain": "ethereum",
                                "gas_used": int(tx.get("gasUsed", 0))
                            })
            except Exception as e:
                logger.error(f"Etherscan fetch error for {wallet}: {e}")
    
    # Deduplicate by hash
    seen = set()
    unique_txs = []
    for tx in transactions:
        if tx["hash"] not in seen:
            seen.add(tx["hash"])
            unique_txs.append(tx)
    
    return unique_txs


async def get_wallet_balance_eth(address: str) -> float:
    """Returns ETH balance of a wallet in ETH."""
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            params = {
                "module": "account",
                "action": "balance",
                "address": address,
                "tag": "latest",
                "apikey": settings.ETHERSCAN_API_KEY
            }
            resp = await client.get(ETHERSCAN_BASE, params=params)
            data = resp.json()
            if data.get("status") == "1":
                return int(data["result"]) / 1e18
        except Exception as e:
            logger.error(f"Balance fetch error: {e}")
    return 0.0


async def get_token_transfers_large(min_usd_value: float = 100000.0) -> List[Dict[str, Any]]:
    """
    Fetch large ERC-20 token transfers (USDT, USDC, WETH) from Etherscan.
    """
    # USDT contract
    USDT_CONTRACT = "0xdAC17F958D2ee523a2206206994597C13D831ec7"
    transfers = []
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            params = {
                "module": "account",
                "action": "tokentx",
                "contractaddress": USDT_CONTRACT,
                "page": 1,
                "offset": 50,
                "sort": "desc",
                "apikey": settings.ETHERSCAN_API_KEY
            }
            resp = await client.get(ETHERSCAN_BASE, params=params)
            data = resp.json()
            
            if data.get("status") == "1":
                for tx in data["result"]:
                    decimals = int(tx.get("tokenDecimal", 6))
                    value = int(tx.get("value", 0)) / (10 ** decimals)
                    if value >= min_usd_value:
                        transfers.append({
                            "hash": tx["hash"],
                            "from_address": tx["from"],
                            "to_address": tx["to"],
                            "value_usd": value,
                            "token_symbol": tx.get("tokenSymbol", "UNKNOWN"),
                            "timestamp": int(tx["timeStamp"]),
                            "chain": "ethereum",
                        })
        except Exception as e:
            logger.error(f"Token transfer fetch error: {e}")
    
    return transfers
```

### 6.2 `backend/ingestion/coingecko_client.py`
```python
import httpx
from typing import Dict, Any, List
import logging

logger = logging.getLogger(__name__)
COINGECKO_BASE = "https://api.coingecko.com/api/v3"

async def get_current_prices() -> Dict[str, float]:
    """Returns current ETH and BTC prices in USD."""
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            resp = await client.get(
                f"{COINGECKO_BASE}/simple/price",
                params={"ids": "ethereum,bitcoin", "vs_currencies": "usd"}
            )
            data = resp.json()
            return {
                "ETH": data.get("ethereum", {}).get("usd", 0),
                "BTC": data.get("bitcoin", {}).get("usd", 0)
            }
        except Exception as e:
            logger.error(f"CoinGecko price fetch error: {e}")
            return {"ETH": 0, "BTC": 0}


async def get_price_history_24h(coin: str = "ethereum") -> List[Dict[str, Any]]:
    """
    Returns hourly price data for last 24 hours.
    coin: 'ethereum' or 'bitcoin'
    Returns list of {timestamp, price} dicts.
    """
    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            resp = await client.get(
                f"{COINGECKO_BASE}/coins/{coin}/market_chart",
                params={"vs_currency": "usd", "days": "1", "interval": "hourly"}
            )
            data = resp.json()
            prices = data.get("prices", [])
            return [{"timestamp": p[0] // 1000, "price": p[1]} for p in prices]
        except Exception as e:
            logger.error(f"Price history fetch error: {e}")
            return []
```

### 6.3 `backend/ingestion/scheduler.py`
```python
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from services.whale_service import process_new_transactions
from services.price_service import update_price_cache
from services.alert_service import check_and_fire_alerts
from config import settings
import logging

logger = logging.getLogger(__name__)
scheduler = AsyncIOScheduler()

async def start_scheduler():
    """Register all polling jobs and start the scheduler."""
    
    # Job 1: Fetch new whale transactions every 30s
    scheduler.add_job(
        process_new_transactions,
        trigger=IntervalTrigger(seconds=settings.POLL_INTERVAL_SECONDS),
        id="whale_poll",
        name="Whale Transaction Poller",
        replace_existing=True,
        max_instances=1
    )
    
    # Job 2: Update price cache every 60s
    scheduler.add_job(
        update_price_cache,
        trigger=IntervalTrigger(seconds=60),
        id="price_poll",
        name="Price Cache Updater",
        replace_existing=True,
        max_instances=1
    )
    
    # Job 3: Check alert conditions every 45s
    scheduler.add_job(
        check_and_fire_alerts,
        trigger=IntervalTrigger(seconds=45),
        id="alert_check",
        name="Alert Engine",
        replace_existing=True,
        max_instances=1
    )
    
    scheduler.start()
    logger.info(f"Scheduler started. Polling blockchain every {settings.POLL_INTERVAL_SECONDS}s")
```

---

## 7. AI INTELLIGENCE LAYER — NVIDIA NIM

### 7.1 `backend/services/ai_service.py`
```python
from openai import AsyncOpenAI
from config import settings
from typing import Dict, Any, Optional
import logging
import time

logger = logging.getLogger(__name__)

# NVIDIA NIM uses the OpenAI-compatible SDK
nvidia_client = AsyncOpenAI(
    base_url=settings.NVIDIA_BASE_URL,
    api_key=settings.NVIDIA_API_KEY
)

# Cooldown tracker: wallet_address -> last_called_timestamp
_narrative_cooldowns: Dict[str, float] = {}


async def generate_whale_narrative(
    wallet_address: str,
    value_eth: float,
    from_addr: str,
    to_addr: str,
    current_price: float,
    price_change_24h: float,
    historical_pattern: Optional[str] = None
) -> Dict[str, Any]:
    """
    Uses NVIDIA NIM (Nemotron-70B) to generate a market intelligence narrative
    for a large whale transaction.
    
    Returns:
        {
          "narrative": str,         # 2-3 sentence intelligence brief
          "signal": str,            # "BULLISH" | "BEARISH" | "NEUTRAL"
          "confidence": float,      # 0.0 - 1.0
          "action_hint": str        # Brief trading implication
        }
    """
    # Enforce cooldown per wallet
    now = time.time()
    last_called = _narrative_cooldowns.get(wallet_address, 0)
    if now - last_called < settings.AI_NARRATIVE_COOLDOWN:
        return {
            "narrative": "Monitoring wallet movement. AI analysis on cooldown.",
            "signal": "NEUTRAL",
            "confidence": 0.5,
            "action_hint": "Wait for next AI cycle."
        }
    
    _narrative_cooldowns[wallet_address] = now
    
    system_prompt = """You are a crypto market intelligence analyst specializing in whale wallet behavior analysis. 
You analyze large blockchain transactions and generate concise, actionable market intelligence.
Your analysis is data-driven, professional, and never gives financial advice — only pattern observations.
Always respond in valid JSON only. No markdown, no explanation outside the JSON."""

    user_prompt = f"""Analyze this whale transaction and generate market intelligence:

TRANSACTION DATA:
- Wallet: {wallet_address[:10]}...{wallet_address[-6:]}
- Movement: {value_eth:.2f} ETH (${value_eth * current_price:,.0f} USD)
- From: {from_addr[:10]}...{from_addr[-6:]}
- To: {to_addr[:10]}...{to_addr[-6:]}
- Current ETH Price: ${current_price:,.2f}
- 24h Price Change: {price_change_24h:+.2f}%
- Historical Pattern: {historical_pattern or "No prior data"}

Generate market intelligence JSON with exactly these fields:
{{
  "narrative": "2-3 sentences describing what this whale movement likely means based on the data",
  "signal": "BULLISH or BEARISH or NEUTRAL",
  "confidence": 0.0 to 1.0,
  "action_hint": "One sentence describing what traders might watch for"
}}"""

    try:
        response = await nvidia_client.chat.completions.create(
            model=settings.NVIDIA_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            max_tokens=400,
            temperature=0.3,  # Low temp for consistent analytical output
        )
        
        content = response.choices[0].message.content.strip()
        
        # Strip any accidental markdown
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        
        import json
        result = json.loads(content)
        logger.info(f"AI narrative generated for {wallet_address[:10]}... Signal: {result.get('signal')}")
        return result
        
    except Exception as e:
        logger.error(f"NVIDIA NIM API error: {e}")
        return {
            "narrative": f"Large transaction detected: {value_eth:.2f} ETH moved. Pattern analysis unavailable.",
            "signal": "NEUTRAL",
            "confidence": 0.5,
            "action_hint": "Monitor price action in next 1-4 hours."
        }


async def analyze_wallet_pattern(
    wallet_address: str,
    transaction_history: list
) -> str:
    """
    Analyzes a wallet's historical transaction pattern to identify behavior type.
    Returns a brief pattern description: "Pre-dump distributor", "Accumulator", etc.
    """
    if len(transaction_history) < 3:
        return "Insufficient data for pattern analysis"
    
    history_summary = "\n".join([
        f"- {tx['timestamp']}: {tx['value_eth']:.1f} ETH {tx['direction']}"
        for tx in transaction_history[-10:]
    ])
    
    try:
        response = await nvidia_client.chat.completions.create(
            model=settings.NVIDIA_MODEL,
            messages=[{
                "role": "user",
                "content": f"""Classify this crypto wallet's behavior pattern in 5 words max:

Transaction history:
{history_summary}

Respond with ONLY the pattern label. Examples: "Pre-dump distributor", "Long-term accumulator", "Exchange arb trader", "DeFi yield farmer"."""
            }],
            max_tokens=20,
            temperature=0.1
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Pattern analysis error: {e}")
        return "Unknown pattern"
```

---

## 8. FRONTEND — REACT + THREE.JS 3D UI

### 8.1 `frontend/src/components/graph/useGraphEngine.ts`
```typescript
import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import * as d3 from 'd3-force'
import { GraphNode, GraphEdge } from '../../types/graph'

interface GraphEngineOptions {
  nodes: GraphNode[]
  edges: GraphEdge[]
  onNodeClick?: (node: GraphNode) => void
  onNodeHover?: (node: GraphNode | null) => void
}

export function useGraphEngine(
  containerRef: React.RefObject<HTMLDivElement>,
  options: GraphEngineOptions
) {
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const simulationRef = useRef<d3.Simulation<any, any> | null>(null)
  const nodeMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map())
  const edgeLinesRef = useRef<Map<string, THREE.Line>>(new Map())
  const frameRef = useRef<number>(0)

  const initScene = useCallback(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050a1a)  // Deep navy background
    scene.fog = new THREE.FogExp2(0x050a1a, 0.015)

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 2000)
    camera.position.set(0, 0, 200)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Ambient + point lights for node glow effect
    const ambientLight = new THREE.AmbientLight(0x1a1a2e, 2)
    scene.add(ambientLight)

    const pointLight1 = new THREE.PointLight(0xff6600, 3, 300)  // Orange for whale activity
    pointLight1.position.set(100, 100, 100)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0x0088ff, 2, 300)  // Blue accent
    pointLight2.position.set(-100, -50, -100)
    scene.add(pointLight2)

    // Particle field (star background)
    const starGeometry = new THREE.BufferGeometry()
    const starPositions = new Float32Array(3000 * 3)
    for (let i = 0; i < 3000 * 3; i++) {
      starPositions[i] = (Math.random() - 0.5) * 2000
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.4 })
    scene.add(new THREE.Points(starGeometry, starMaterial))

    sceneRef.current = scene
    cameraRef.current = camera
    rendererRef.current = renderer
  }, [])

  const createNodeMesh = useCallback((node: GraphNode): THREE.Mesh => {
    // Node size = sqrt(wallet value) for visual scaling
    const size = Math.max(2, Math.min(15, Math.sqrt(node.balanceEth / 1000) * 2))
    const geometry = new THREE.SphereGeometry(size, 16, 16)
    
    // Color: orange for recently active, blue for dormant, gold for exchange
    let color = 0x4488ff  // Default blue
    if (node.isRecentlyActive) color = 0xff6600  // Orange - recent activity
    if (node.isExchange) color = 0xffd700       // Gold - known exchange
    if (node.isWhale) color = 0xff4444          // Red - massive whale

    const material = new THREE.MeshPhongMaterial({
      color,
      emissive: color,
      emissiveIntensity: node.isRecentlyActive ? 0.6 : 0.2,
      transparent: true,
      opacity: 0.9,
      shininess: 80
    })

    const mesh = new THREE.Mesh(geometry, material)
    mesh.userData = node
    return mesh
  }, [])

  const createEdgeLine = useCallback((edge: GraphEdge, fromPos: THREE.Vector3, toPos: THREE.Vector3): THREE.Line => {
    const points = [fromPos, toPos]
    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    
    // Edge thickness visual: thicker = more volume transferred
    const opacity = Math.min(0.9, 0.2 + (edge.valueEth / 1000) * 0.7)
    const material = new THREE.LineBasicMaterial({
      color: edge.isRecent ? 0xff6600 : 0x224466,
      transparent: true,
      opacity
    })
    
    return new THREE.Line(geometry, material)
  }, [])

  const buildGraph = useCallback(() => {
    if (!sceneRef.current) return

    // Clear old meshes
    nodeMeshesRef.current.forEach(mesh => sceneRef.current!.remove(mesh))
    edgeLinesRef.current.forEach(line => sceneRef.current!.remove(line))
    nodeMeshesRef.current.clear()
    edgeLinesRef.current.clear()

    const { nodes, edges } = options

    // D3 force simulation for layout
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(edges as any).id((d: any) => d.id).distance(60))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide(20))
      .stop()

    // Run simulation synchronously for initial layout
    for (let i = 0; i < 200; ++i) simulation.tick()

    // Create node meshes
    nodes.forEach(node => {
      const mesh = createNodeMesh(node)
      const n = node as any
      mesh.position.set(n.x || 0, n.y || 0, (Math.random() - 0.5) * 50)
      sceneRef.current!.add(mesh)
      nodeMeshesRef.current.set(node.id, mesh)
    })

    // Create edge lines
    edges.forEach(edge => {
      const fromMesh = nodeMeshesRef.current.get(edge.source as string)
      const toMesh = nodeMeshesRef.current.get(edge.target as string)
      if (fromMesh && toMesh) {
        const line = createEdgeLine(edge, fromMesh.position, toMesh.position)
        sceneRef.current!.add(line)
        edgeLinesRef.current.set(`${edge.source}-${edge.target}`, line)
      }
    })

    simulationRef.current = simulation
  }, [options.nodes, options.edges])

  const animate = useCallback(() => {
    frameRef.current = requestAnimationFrame(animate)
    
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return

    // Slowly rotate the entire graph for cinematic effect
    sceneRef.current.rotation.y += 0.001

    // Pulse recently active nodes
    nodeMeshesRef.current.forEach((mesh, id) => {
      const node = mesh.userData as GraphNode
      if (node.isRecentlyActive) {
        const mat = mesh.material as THREE.MeshPhongMaterial
        mat.emissiveIntensity = 0.3 + Math.sin(Date.now() * 0.003) * 0.3
      }
    })

    rendererRef.current.render(sceneRef.current, cameraRef.current)
  }, [])

  // Mouse interaction
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!containerRef.current || !cameraRef.current || !rendererRef.current) return
    
    const rect = containerRef.current.getBoundingClientRect()
    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    )
    
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(mouse, cameraRef.current)
    
    const meshes = Array.from(nodeMeshesRef.current.values())
    const intersects = raycaster.intersectObjects(meshes)
    
    if (intersects.length > 0) {
      options.onNodeHover?.(intersects[0].object.userData as GraphNode)
    } else {
      options.onNodeHover?.(null)
    }
  }, [options.onNodeHover])

  useEffect(() => {
    initScene()
    animate()

    const container = containerRef.current
    container?.addEventListener('mousemove', handleMouseMove)

    const handleResize = () => {
      if (!container || !cameraRef.current || !rendererRef.current) return
      const w = container.clientWidth
      const h = container.clientHeight
      cameraRef.current.aspect = w / h
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frameRef.current)
      container?.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      rendererRef.current?.dispose()
      rendererRef.current?.domElement.remove()
    }
  }, [])

  useEffect(() => {
    buildGraph()
  }, [options.nodes, options.edges])

  return { nodeMeshesRef, edgeLinesRef }
}
```

### 8.2 `frontend/src/components/graph/WhaleGraph3D.tsx`
```tsx
import React, { useRef, useState } from 'react'
import { useGraphEngine } from './useGraphEngine'
import { NodeTooltip } from './NodeTooltip'
import { GraphNode } from '../../types/graph'
import { useGraphStore } from '../../store/graphStore'

export function WhaleGraph3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const { nodes, edges } = useGraphStore()

  useGraphEngine(containerRef, {
    nodes,
    edges,
    onNodeHover: setHoveredNode
  })

  return (
    <div className="relative w-full h-full">
      {/* Three.js canvas mount */}
      <div
        ref={containerRef}
        className="w-full h-full"
        onMouseMove={e => setMousePos({ x: e.clientX, y: e.clientY })}
      />

      {/* Legend overlay */}
      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur border border-white/10 rounded-lg p-3 text-xs text-gray-300">
        <div className="font-semibold text-white mb-2">WALLET LEGEND</div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span>Active (last 1h)</span>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <span>Exchange wallet</span>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span>Mega whale (&gt;10k ETH)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span>Standard whale</span>
        </div>
      </div>

      {/* Live indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 backdrop-blur border border-white/10 rounded-full px-3 py-1">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-xs text-green-400 font-mono">LIVE</span>
      </div>

      {/* Node count */}
      <div className="absolute bottom-4 right-4 text-xs text-gray-500 font-mono">
        {nodes.length} wallets · {edges.length} connections
      </div>

      {/* Hover tooltip */}
      {hoveredNode && (
        <NodeTooltip node={hoveredNode} position={mousePos} />
      )}
    </div>
  )
}
```

### 8.3 `frontend/src/components/charts/PriceCorrelation.tsx`
```tsx
import React, { useEffect, useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Tooltip, Legend, Filler
} from 'chart.js'
import { Chart } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler)

interface PriceCorrelationProps {
  priceHistory: Array<{ timestamp: number; price: number }>
  whaleEvents: Array<{ timestamp: number; valueEth: number; type: 'IN' | 'OUT' }>
}

export function PriceCorrelation({ priceHistory, whaleEvents }: PriceCorrelationProps) {
  const labels = priceHistory.map(p => {
    const d = new Date(p.timestamp * 1000)
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  })

  const priceData = priceHistory.map(p => p.price)

  // Map whale events to price history timeline
  const whaleInData = priceHistory.map(p => {
    const event = whaleEvents.find(e =>
      Math.abs(e.timestamp - p.timestamp) < 1800 && e.type === 'IN'
    )
    return event ? event.valueEth : null
  })

  const whaleOutData = priceHistory.map(p => {
    const event = whaleEvents.find(e =>
      Math.abs(e.timestamp - p.timestamp) < 1800 && e.type === 'OUT'
    )
    return event ? event.valueEth : null
  })

  const data = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'ETH Price (USD)',
        data: priceData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59,130,246,0.08)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y',
        pointRadius: 0,
        borderWidth: 2
      },
      {
        type: 'bar' as const,
        label: 'Whale IN (ETH)',
        data: whaleInData,
        backgroundColor: 'rgba(34,197,94,0.7)',
        yAxisID: 'y1',
        barThickness: 8
      },
      {
        type: 'bar' as const,
        label: 'Whale OUT (ETH)',
        data: whaleOutData,
        backgroundColor: 'rgba(239,68,68,0.7)',
        yAxisID: 'y1',
        barThickness: 8
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { labels: { color: '#9ca3af', font: { size: 11 } } },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.9)',
        titleColor: '#fff',
        bodyColor: '#9ca3af',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: { color: '#4b5563', maxTicksLimit: 12 },
        grid: { color: 'rgba(255,255,255,0.03)' }
      },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        ticks: { color: '#3b82f6', callback: (v: any) => `$${v.toLocaleString()}` },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      y1: {
        type: 'linear' as const,
        position: 'right' as const,
        ticks: { color: '#9ca3af', callback: (v: any) => `${v}Ξ` },
        grid: { drawOnChartArea: false }
      }
    }
  }

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Price Correlation — 24h
        </span>
        <span className="text-xs text-gray-600 font-mono">ETH/USD vs Whale Flows</span>
      </div>
      <div className="h-[calc(100%-2rem)]">
        <Chart type="bar" data={data} options={options} />
      </div>
    </div>
  )
}
```

---

## 9. WEBSOCKET REAL-TIME LAYER

### 9.1 `backend/api/websocket.py`
```python
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
import json
import asyncio
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"Client connected. Total: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info(f"Client disconnected. Total: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        data = json.dumps(message)
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(data)
            except Exception:
                disconnected.append(connection)
        for conn in disconnected:
            self.disconnect(conn)

manager = ConnectionManager()

@router.websocket("/ws/feed")
async def websocket_feed(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive — actual data comes from broadcasts
            await asyncio.sleep(30)
            await websocket.send_text(json.dumps({"type": "ping"}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Expose for services to call
async def broadcast_whale_event(event: dict):
    """Called by whale_service when new large transaction detected."""
    await manager.broadcast({
        "type": "whale_transaction",
        "data": event
    })

async def broadcast_alert(alert: dict):
    """Called by alert_service when alert condition triggered."""
    await manager.broadcast({
        "type": "alert",
        "data": alert
    })

async def broadcast_price_update(prices: dict):
    """Called by price_service every 60s."""
    await manager.broadcast({
        "type": "price_update",
        "data": prices
    })
```

### 9.2 `frontend/src/hooks/useWebSocket.ts`
```typescript
import { useEffect, useRef, useCallback } from 'react'
import { useWhaleStore } from '../store/whaleStore'
import { useAlertStore } from '../store/alertStore'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/feed'

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<number>()
  const { addTransaction } = useWhaleStore()
  const { addAlert } = useAlertStore()

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('🐋 WebSocket connected to whale feed')
        clearTimeout(reconnectTimeoutRef.current)
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          
          switch (message.type) {
            case 'whale_transaction':
              addTransaction(message.data)
              break
            case 'alert':
              addAlert(message.data)
              // Flash notification
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(`🐋 Whale Alert`, {
                  body: message.data.message,
                  icon: '/whale-icon.png'
                })
              }
              break
            case 'price_update':
              // handled by price store
              break
            case 'ping':
              break
          }
        } catch (e) {
          console.error('WS message parse error:', e)
        }
      }

      ws.onclose = () => {
        console.log('WebSocket closed. Reconnecting in 3s...')
        reconnectTimeoutRef.current = window.setTimeout(connect, 3000)
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        ws.close()
      }
    } catch (e) {
      console.error('WebSocket connection failed:', e)
      reconnectTimeoutRef.current = window.setTimeout(connect, 5000)
    }
  }, [addTransaction, addAlert])

  useEffect(() => {
    connect()
    // Request notification permission
    if ('Notification' in window) {
      Notification.requestPermission()
    }
    return () => {
      clearTimeout(reconnectTimeoutRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  return wsRef
}
```

---

## 10. DATABASE SCHEMA

### 10.1 `backend/models/whale_transaction.py`
```python
from sqlalchemy import Column, String, Float, Integer, BigInteger, Boolean, DateTime, Text
from sqlalchemy.sql import func
from models.database import Base

class WhaleTransaction(Base):
    __tablename__ = "whale_transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    tx_hash = Column(String(100), unique=True, index=True, nullable=False)
    from_address = Column(String(100), index=True, nullable=False)
    to_address = Column(String(100), index=True, nullable=False)
    value_eth = Column(Float, nullable=False)
    value_usd = Column(Float, nullable=True)     # Price at time of tx
    token_symbol = Column(String(20), default="ETH")
    chain = Column(String(20), default="ethereum")
    block_number = Column(BigInteger, nullable=True)
    tx_timestamp = Column(BigInteger, nullable=False)   # Unix timestamp
    
    # AI analysis
    ai_narrative = Column(Text, nullable=True)
    ai_signal = Column(String(20), nullable=True)       # BULLISH | BEARISH | NEUTRAL
    ai_confidence = Column(Float, nullable=True)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_watchlisted = Column(Boolean, default=False)
```

### 10.2 `backend/models/wallet.py`
```python
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, Text
from sqlalchemy.sql import func
from models.database import Base

class Wallet(Base):
    __tablename__ = "wallets"
    
    id = Column(Integer, primary_key=True, index=True)
    address = Column(String(100), unique=True, index=True, nullable=False)
    label = Column(String(200), nullable=True)          # "Binance Hot Wallet", etc.
    chain = Column(String(20), default="ethereum")
    balance_eth = Column(Float, default=0.0)
    balance_usd = Column(Float, default=0.0)
    tx_count = Column(Integer, default=0)
    is_exchange = Column(Boolean, default=False)
    is_whale = Column(Boolean, default=False)           # >1000 ETH
    is_watchlisted = Column(Boolean, default=False)
    behavior_pattern = Column(String(200), nullable=True)  # AI-classified
    last_active_timestamp = Column(BigInteger, nullable=True)
    first_seen_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
```

### 10.3 SQL Migration (run via Alembic)
```sql
-- Core tables auto-created via SQLAlchemy metadata.create_all()
-- These indexes optimize the most common queries:

CREATE INDEX idx_whale_tx_timestamp ON whale_transactions(tx_timestamp DESC);
CREATE INDEX idx_whale_tx_from ON whale_transactions(from_address);
CREATE INDEX idx_whale_tx_to ON whale_transactions(to_address);
CREATE INDEX idx_whale_tx_value ON whale_transactions(value_eth DESC);
CREATE INDEX idx_wallet_balance ON wallets(balance_eth DESC);
CREATE INDEX idx_wallet_watchlist ON wallets(is_watchlisted) WHERE is_watchlisted = true;
```

---

## 11. ALERT ENGINE

### 11.1 `backend/services/alert_service.py`
```python
from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from models.watchlist import WatchlistEntry
from services.cache_service import get_cached_prices
from api.websocket import broadcast_alert
from services.ai_service import generate_whale_narrative
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

# Alert threshold rules
ALERT_RULES = [
    {
        "id": "mega_whale",
        "name": "Mega Whale Movement",
        "condition": lambda tx: tx.value_eth >= 1000,
        "priority": "CRITICAL",
        "emoji": "🔴"
    },
    {
        "id": "large_whale",
        "name": "Large Whale Movement",
        "condition": lambda tx: 500 <= tx.value_eth < 1000,
        "priority": "HIGH",
        "emoji": "🟠"
    },
    {
        "id": "whale",
        "name": "Whale Transaction",
        "condition": lambda tx: 100 <= tx.value_eth < 500,
        "priority": "MEDIUM",
        "emoji": "🟡"
    },
    {
        "id": "exchange_inflow",
        "name": "Exchange Inflow Detected",
        "condition": lambda tx: tx.to_address in KNOWN_EXCHANGE_ADDRESSES,
        "priority": "HIGH",
        "emoji": "📥"
    },
    {
        "id": "exchange_outflow",
        "name": "Exchange Outflow Detected",
        "condition": lambda tx: tx.from_address in KNOWN_EXCHANGE_ADDRESSES,
        "priority": "HIGH",
        "emoji": "📤"
    }
]

KNOWN_EXCHANGE_ADDRESSES = {
    "0x28C6c06298d514Db089934071355E5743bf21d60",  # Binance
    "0xDFd5293D8e347dFe59E90eFd55b2956a1343963D",  # Coinbase
}


async def check_and_fire_alerts():
    """
    Checks recent transactions against alert rules.
    Fires WebSocket broadcasts for matched conditions.
    """
    try:
        async with get_db_session() as session:
            # Get transactions from last 2 minutes not yet alerted
            cutoff = datetime.utcnow() - timedelta(minutes=2)
            from sqlalchemy import select
            result = await session.execute(
                select(WhaleTransaction)
                .where(WhaleTransaction.created_at >= cutoff)
                .order_by(WhaleTransaction.value_eth.desc())
            )
            recent_txs = result.scalars().all()

        prices = await get_cached_prices()
        
        for tx in recent_txs:
            tx.value_usd = tx.value_eth * prices.get("ETH", 3000)
            
            for rule in ALERT_RULES:
                try:
                    if rule["condition"](tx):
                        # Generate AI narrative for high priority alerts
                        ai_data = None
                        if rule["priority"] in ["CRITICAL", "HIGH"]:
                            ai_data = await generate_whale_narrative(
                                wallet_address=tx.from_address,
                                value_eth=tx.value_eth,
                                from_addr=tx.from_address,
                                to_addr=tx.to_address,
                                current_price=prices.get("ETH", 3000),
                                price_change_24h=0.0
                            )
                        
                        alert_payload = {
                            "id": f"{rule['id']}_{tx.tx_hash[:8]}",
                            "rule": rule["name"],
                            "priority": rule["priority"],
                            "emoji": rule["emoji"],
                            "tx_hash": tx.tx_hash,
                            "from_address": tx.from_address,
                            "to_address": tx.to_address,
                            "value_eth": tx.value_eth,
                            "value_usd": tx.value_usd,
                            "timestamp": tx.tx_timestamp,
                            "ai_signal": ai_data.get("signal") if ai_data else None,
                            "ai_narrative": ai_data.get("narrative") if ai_data else None,
                            "ai_confidence": ai_data.get("confidence") if ai_data else None,
                        }
                        
                        await broadcast_alert(alert_payload)
                        logger.info(f"Alert fired: {rule['emoji']} {rule['name']} — {tx.value_eth:.0f} ETH")
                        break  # One alert per transaction
                        
                except Exception as e:
                    logger.error(f"Alert rule check error: {e}")

    except Exception as e:
        logger.error(f"Alert engine error: {e}")
```

---

## 12. API ENDPOINTS REFERENCE

### Core Endpoints
```
GET  /health                              → System health check

GET  /api/v1/whales/transactions          → Recent whale transactions (paginated)
     ?limit=50&offset=0&chain=ethereum&min_eth=100

GET  /api/v1/whales/top                   → Top 10 whales by activity (24h)
GET  /api/v1/whales/{address}/history     → Transaction history for a wallet
GET  /api/v1/whales/{address}/profile     → Wallet profile + AI pattern

GET  /api/v1/graph/topology               → Full graph nodes + edges JSON
GET  /api/v1/graph/ego/{address}          → Ego network for a single wallet

GET  /api/v1/prices/current               → Current ETH + BTC prices
GET  /api/v1/prices/history/{coin}        → 24h hourly price history

GET  /api/v1/alerts                       → Alert history (last 100)
POST /api/v1/alerts/rules                 → Create custom alert rule
DELETE /api/v1/alerts/rules/{rule_id}     → Delete alert rule

GET  /api/v1/watchlist                    → Get user watchlist
POST /api/v1/watchlist/{address}          → Add wallet to watchlist
DELETE /api/v1/watchlist/{address}        → Remove from watchlist

POST /api/v1/ai/analyze/{address}         → Trigger AI analysis for a wallet
GET  /api/v1/ai/narrative/{tx_hash}       → Get AI narrative for a tx

WS   /ws/feed                             → Real-time event stream
```

---

## 13. DEPLOYMENT

### 13.1 `docker-compose.yml`
```yaml
version: '3.9'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: whaledb
      POSTGRES_USER: whale
      POSTGRES_PASSWORD: whale123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U whale"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file: .env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    command: uvicorn main:app --host 0.0.0.0 --port 8000 --reload

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:8000
      - VITE_WS_URL=ws://localhost:8000/ws/feed
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

### 13.2 Render Deployment (Production)
```yaml
# render.yaml
services:
  - type: web
    name: whale-tracker-api
    runtime: python
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: whale-postgres
          property: connectionString
      - key: REDIS_URL
        fromService:
          name: whale-redis
          type: redis
          property: connectionString

  - type: web
    name: whale-tracker-frontend
    runtime: static
    buildCommand: npm run build
    staticPublishPath: dist

databases:
  - name: whale-postgres
    databaseName: whaledb
    user: whale
    plan: free

  - name: whale-redis
    plan: free
```

---

## 14. FILE-BY-FILE IMPLEMENTATION GUIDE

> **Instructions for the AI Agent:** Implement files in this exact order. Each step depends on the previous.

### PHASE 1: Foundation (Day 1)
```
ORDER | FILE                                    | PRIORITY
------|-----------------------------------------|----------
  1   | backend/.env (from .env.example)         | BLOCKER
  2   | backend/requirements.txt                 | BLOCKER
  3   | backend/config.py                        | BLOCKER
  4   | backend/models/database.py               | BLOCKER
  5   | backend/models/whale_transaction.py      | BLOCKER
  6   | backend/models/wallet.py                 | BLOCKER
  7   | backend/models/alert.py                  | HIGH
  8   | backend/models/watchlist.py              | HIGH
  9   | backend/main.py                          | BLOCKER
 10   | docker-compose.yml                       | HIGH
```

### PHASE 2: Data Pipeline (Day 1–2)
```
 11   | backend/ingestion/etherscan_client.py    | BLOCKER
 12   | backend/ingestion/coingecko_client.py    | BLOCKER
 13   | backend/ingestion/blockchain_info_client | MEDIUM
 14   | backend/services/cache_service.py        | HIGH
 15   | backend/services/whale_service.py        | BLOCKER
 16   | backend/services/price_service.py        | HIGH
 17   | backend/ingestion/scheduler.py           | BLOCKER
```

### PHASE 3: AI + Alerts (Day 2)
```
 18   | backend/services/ai_service.py           | BLOCKER (NVIDIA NIM)
 19   | backend/services/alert_service.py        | HIGH
 20   | backend/api/websocket.py                 | BLOCKER
```

### PHASE 4: REST API Routes (Day 2–3)
```
 21   | backend/schemas/ (all files)             | HIGH
 22   | backend/api/routes/whales.py             | BLOCKER
 23   | backend/api/routes/graph.py              | HIGH
 24   | backend/api/routes/prices.py             | HIGH
 25   | backend/api/routes/alerts.py             | MEDIUM
 26   | backend/api/routes/watchlist.py          | MEDIUM
 27   | backend/api/routes/ai.py                 | MEDIUM
```

### PHASE 5: Frontend Core (Day 3–4)
```
 28   | frontend/package.json                    | BLOCKER
 29   | frontend/vite.config.ts                  | BLOCKER
 30   | frontend/tailwind.config.js              | HIGH
 31   | frontend/src/main.tsx                    | BLOCKER
 32   | frontend/src/App.tsx                     | BLOCKER
 33   | frontend/src/index.css (dark theme)      | HIGH
 34   | frontend/src/types/ (all)                | HIGH
 35   | frontend/src/api/client.ts               | HIGH
 36   | frontend/src/store/whaleStore.ts         | HIGH
 37   | frontend/src/store/graphStore.ts         | HIGH
 38   | frontend/src/store/alertStore.ts         | HIGH
```

### PHASE 6: 3D Visualization (Day 4)
```
 39   | frontend/src/hooks/useWebSocket.ts       | BLOCKER
 40   | frontend/src/components/graph/useGraphEngine.ts  | BLOCKER
 41   | frontend/src/components/graph/WhaleGraph3D.tsx   | BLOCKER
 42   | frontend/src/components/graph/NodeTooltip.tsx    | HIGH
 43   | frontend/src/components/graph/GraphControls.tsx  | MEDIUM
```

### PHASE 7: Charts + Alerts UI (Day 4–5)
```
 44   | frontend/src/components/charts/PriceCorrelation.tsx | HIGH
 45   | frontend/src/components/alerts/AlertFeed.tsx        | HIGH
 46   | frontend/src/components/alerts/AlertCard.tsx        | HIGH
 47   | frontend/src/components/alerts/WatchlistPanel.tsx   | MEDIUM
 48   | frontend/src/components/ai/AIInsightPanel.tsx       | HIGH
 49   | frontend/src/components/layout/Sidebar.tsx          | HIGH
 50   | frontend/src/components/layout/TopBar.tsx           | HIGH
 51   | frontend/src/components/layout/BottomPanel.tsx      | MEDIUM
```

### PHASE 8: Deployment (Day 5)
```
 52   | backend/Dockerfile                                   | HIGH
 53   | frontend/Dockerfile                                  | HIGH
 54   | docker-compose.yml (finalize)                        | BLOCKER
 55   | README.md                                            | MEDIUM
```

---

## 15. TESTING CHECKLIST

```bash
# 1. Backend health
curl http://localhost:8000/health
# Expected: {"status": "alive", "service": "CryptoWhale Intelligence"}

# 2. Whale transactions (after 30s for first poll)
curl http://localhost:8000/api/v1/whales/transactions?limit=5
# Expected: JSON array with transaction objects

# 3. Graph topology
curl http://localhost:8000/api/v1/graph/topology
# Expected: {"nodes": [...], "edges": [...]}

# 4. AI narrative (requires NVIDIA_API_KEY)
curl -X POST http://localhost:8000/api/v1/ai/analyze/0x28C6c06298d514Db089934071355E5743bf21d60
# Expected: {"narrative": "...", "signal": "...", "confidence": 0.X}

# 5. WebSocket connection test
wscat -c ws://localhost:8000/ws/feed
# Expected: Receives ping every 30s, whale events when triggered

# 6. Frontend loads
open http://localhost:5173
# Expected: Dark 3D graph with nodes visible

# 7. Price correlation chart
# Expected: ETH price line + whale event bars visible in bottom panel

# 8. Alert panel
# Wait for whale event or manually trigger:
curl -X POST http://localhost:8000/api/v1/alerts/test
# Expected: Alert appears in right panel in real-time
```

---

## APPENDIX: NVIDIA NIM MODEL NOTES

| Model | Best For | Notes |
|-------|---------|-------|
| `nvidia/llama-3.1-nemotron-70b-instruct` | High-quality narratives | Recommended |
| `meta/llama-3.1-405b-instruct` | Maximum reasoning depth | Use for pattern analysis |
| `meta/llama-3.1-8b-instruct` | High-volume low-cost calls | Use for simple classifications |

**NVIDIA NIM API base URL:** `https://integrate.api.nvidia.com/v1`  
**SDK:** Use `openai` Python package with custom `base_url` — NVIDIA NIM is fully OpenAI-compatible.

```python
from openai import AsyncOpenAI
client = AsyncOpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key="nvapi-YOUR-KEY"
)
```

---

*PRD Version 1.0 — CryptoWhale Intelligence*  
*Built for agentic IDE execution with NVIDIA NIM + Etherscan + CoinGecko + Three.js*
