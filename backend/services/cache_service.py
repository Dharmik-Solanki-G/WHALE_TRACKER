import redis.asyncio as redis
from config import settings
from typing import Dict, Any, Optional
import json
import logging

logger = logging.getLogger(__name__)

_redis_client: Optional[redis.Redis] = None


async def get_redis() -> redis.Redis:
    global _redis_client
    if _redis_client is None:
        try:
            _redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
            await _redis_client.ping()
            logger.info("Redis connection established.")
        except Exception as e:
            logger.error(f"Redis connection failed: {e}")
            _redis_client = None
            raise
    return _redis_client


async def cache_set(key: str, value: Any, ttl: int = 300):
    """Set value in Redis cache with TTL."""
    try:
        r = await get_redis()
        await r.set(key, json.dumps(value), ex=ttl)
    except Exception as e:
        logger.error(f"Redis cache_set error: {e}")


async def cache_get(key: str) -> Optional[Any]:
    """Get value from Redis cache."""
    try:
        r = await get_redis()
        val = await r.get(key)
        return json.loads(val) if val else None
    except Exception as e:
        logger.error(f"Redis cache_get error: {e}")
        return None


async def get_cached_prices() -> Dict[str, float]:
    """Get cached ETH/BTC prices or return defaults."""
    cached = await cache_get("prices:current")
    if cached:
        return cached
    return {"ETH": 0, "BTC": 0}


async def cache_prices(prices: Dict[str, float]):
    """Cache ETH/BTC prices with 90s TTL."""
    await cache_set("prices:current", prices, ttl=90)


async def cache_graph_topology(topology: dict):
    """Cache the graph topology with 60s TTL."""
    await cache_set("graph:topology", topology, ttl=60)


async def get_cached_graph_topology() -> Optional[dict]:
    """Get cached graph topology."""
    return await cache_get("graph:topology")
