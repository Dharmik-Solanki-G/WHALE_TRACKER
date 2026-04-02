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
                params={"ids": "ethereum,bitcoin", "vs_currencies": "usd"},
            )
            data = resp.json()
            return {
                "ETH": data.get("ethereum", {}).get("usd", 0),
                "BTC": data.get("bitcoin", {}).get("usd", 0),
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
                params={"vs_currency": "usd", "days": "1", "interval": "hourly"},
            )
            data = resp.json()
            prices = data.get("prices", [])
            return [{"timestamp": p[0] // 1000, "price": p[1]} for p in prices]
        except Exception as e:
            logger.error(f"Price history fetch error: {e}")
            return []
