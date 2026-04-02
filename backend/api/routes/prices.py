from fastapi import APIRouter
from services.price_service import get_prices, get_price_history

router = APIRouter()


@router.get("/current")
async def current_prices():
    """Get current ETH and BTC prices."""
    return await get_prices()


@router.get("/history/{coin}")
async def price_history(coin: str):
    """Get 24h hourly price history for a coin (ethereum or bitcoin)."""
    allowed = {"ethereum", "bitcoin"}
    if coin not in allowed:
        return {"error": f"Coin must be one of: {allowed}"}
    history = await get_price_history(coin)
    return {"coin": coin, "prices": history}
