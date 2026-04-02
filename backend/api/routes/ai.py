from fastapi import APIRouter
from services.ai_service import generate_whale_narrative
from services.cache_service import get_cached_prices
from services.whale_service import get_wallet_transactions
from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from sqlalchemy import select

router = APIRouter()


@router.post("/analyze/{address}")
async def analyze_wallet(address: str):
    """Trigger NVIDIA NIM AI analysis for a wallet's recent activity."""
    try:
        prices = await get_cached_prices()
        eth_price = prices.get("ETH", 3000)

        # Get most recent transaction for this wallet
        async with get_db_session() as session:
            result = await session.execute(
                select(WhaleTransaction)
                .where(
                    (WhaleTransaction.from_address == address)
                    | (WhaleTransaction.to_address == address)
                )
                .order_by(WhaleTransaction.tx_timestamp.desc())
                .limit(1)
            )
            tx = result.scalar_one_or_none()

        if not tx:
            return {
                "narrative": "No recent transactions found for this wallet.",
                "signal": "NEUTRAL",
                "confidence": 0.0,
                "action_hint": "Add to watchlist to track future activity.",
            }

        analysis = await generate_whale_narrative(
            wallet_address=address,
            value_eth=tx.value_eth,
            from_addr=tx.from_address,
            to_addr=tx.to_address,
            current_price=eth_price,
            price_change_24h=0.0,
        )

        # Update transaction with AI data
        async with get_db_session() as session:
            result = await session.execute(
                select(WhaleTransaction).where(WhaleTransaction.tx_hash == tx.tx_hash)
            )
            db_tx = result.scalar_one_or_none()
            if db_tx:
                db_tx.ai_narrative = analysis.get("narrative")
                db_tx.ai_signal = analysis.get("signal")
                db_tx.ai_confidence = analysis.get("confidence")

        return analysis

    except Exception as e:
        return {"error": str(e)}


@router.get("/narrative/{tx_hash}")
async def get_narrative(tx_hash: str):
    """Get AI narrative for a specific transaction."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(WhaleTransaction).where(WhaleTransaction.tx_hash == tx_hash)
            )
            tx = result.scalar_one_or_none()

        if not tx:
            return {"error": "Transaction not found"}

        if tx.ai_narrative:
            return {
                "narrative": tx.ai_narrative,
                "signal": tx.ai_signal,
                "confidence": tx.ai_confidence,
            }

        return {
            "narrative": "AI analysis not yet generated for this transaction.",
            "signal": "NEUTRAL",
            "confidence": 0.0,
        }
    except Exception as e:
        return {"error": str(e)}
