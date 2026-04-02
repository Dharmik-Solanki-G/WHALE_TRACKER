from ingestion.coingecko_client import get_current_prices, get_price_history_24h
from services.cache_service import cache_prices, get_cached_prices
from api.websocket import broadcast_price_update
import logging

logger = logging.getLogger(__name__)


async def update_price_cache():
    """Scheduled job: fetch current prices from CoinGecko and cache + broadcast."""
    try:
        prices = await get_current_prices()
        if prices.get("ETH", 0) > 0:
            await cache_prices(prices)
            await broadcast_price_update(prices)
            logger.info(f"Price update: ETH=${prices['ETH']:,.2f} BTC=${prices['BTC']:,.2f}")
    except Exception as e:
        logger.error(f"Price update error: {e}")


async def get_prices():
    """Get current prices (from cache or fresh)."""
    cached = await get_cached_prices()
    if cached.get("ETH", 0) > 0:
        return cached
    # Fallback: fetch fresh
    prices = await get_current_prices()
    await cache_prices(prices)
    return prices


async def get_price_history(coin: str = "ethereum"):
    """Get 24h price history for a coin."""
    return await get_price_history_24h(coin)
