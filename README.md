# 🐋 CryptoWhale Intelligence

Real-time crypto whale wallet tracker with 3D force-directed graph visualization and AI-powered market intelligence.

## Features

- **3D Force-Directed Graph** — Three.js visualization of whale wallet relationships
- **Real-Time Tracking** — Polls Etherscan every 30s for large ETH transactions (>100 ETH)
- **AI Intelligence** — NVIDIA NIM (Nemotron-70B) generates market narratives for whale movements
- **Live Alerts** — WebSocket-powered alerts with priority levels (CRITICAL/HIGH/MEDIUM)
- **Price Correlation** — Chart.js overlay of ETH price vs whale flows (24h)
- **Watchlist** — Pin wallets for priority tracking
- **Dark Theme** — Deep navy space aesthetic with particle star field

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11 + FastAPI + Uvicorn |
| Database | PostgreSQL 15 + Redis 7 |
| AI | NVIDIA NIM (nvidia/llama-3.1-nemotron-70b-instruct) |
| Frontend | React 18 + Vite + TypeScript |
| 3D Viz | Three.js r128 + D3-force |
| Charts | Chart.js 4 |
| Styling | Tailwind CSS |

## Quick Start

### 1. Configure Environment

```bash
cp .env.example .env
# Edit .env and add your API keys:
# - NVIDIA_API_KEY
# - ETHERSCAN_API_KEY
# - COINGECKO_API_KEY (optional)
```

### 2. Start Infrastructure

```bash
docker-compose up -d postgres redis
```

### 3. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 5. Open

Navigate to `http://localhost:5173`

## Docker (Full Stack)

```bash
docker-compose up
```

This starts all 4 services: PostgreSQL, Redis, Backend (port 8000), Frontend (port 5173).

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /health` | System health check |
| `GET /api/v1/whales/transactions` | Recent whale transactions |
| `GET /api/v1/whales/top` | Top 10 active whales (24h) |
| `GET /api/v1/graph/topology` | Graph nodes + edges JSON |
| `GET /api/v1/prices/current` | Current ETH + BTC prices |
| `GET /api/v1/prices/history/{coin}` | 24h hourly price history |
| `GET /api/v1/alerts` | Alert history |
| `GET/POST/DELETE /api/v1/watchlist` | Watchlist CRUD |
| `POST /api/v1/ai/analyze/{address}` | Trigger AI analysis |
| `WS /ws/feed` | Real-time event stream |

## License

MIT
