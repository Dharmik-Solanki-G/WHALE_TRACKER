from fastapi import APIRouter, Query
from services.whale_service import get_top_whales, get_wallet_profile, get_wallet_transactions
from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from schemas.whale import WhaleTransactionResponse, WalletResponse, TopWhaleResponse
from sqlalchemy import select
from typing import Optional

router = APIRouter()


@router.get("/transactions")
async def get_transactions(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    chain: Optional[str] = None,
    min_eth: Optional[float] = None,
):
    """Get recent whale transactions with optional filters."""
    try:
        async with get_db_session() as session:
            query = select(WhaleTransaction).order_by(
                WhaleTransaction.tx_timestamp.desc()
            )
            if chain:
                query = query.where(WhaleTransaction.chain == chain)
            if min_eth:
                query = query.where(WhaleTransaction.value_eth >= min_eth)
            query = query.offset(offset).limit(limit)

            result = await session.execute(query)
            txs = result.scalars().all()

        return [
            {
                "id": tx.id,
                "tx_hash": tx.tx_hash,
                "from_address": tx.from_address,
                "to_address": tx.to_address,
                "value_eth": tx.value_eth,
                "value_usd": tx.value_usd,
                "token_symbol": tx.token_symbol,
                "chain": tx.chain,
                "block_number": tx.block_number,
                "tx_timestamp": tx.tx_timestamp,
                "ai_narrative": tx.ai_narrative,
                "ai_signal": tx.ai_signal,
                "ai_confidence": tx.ai_confidence,
            }
            for tx in txs
        ]
    except Exception as e:
        return {"error": str(e)}


@router.get("/top")
async def top_whales():
    """Get top 10 most active whales in last 24h."""
    whales = await get_top_whales(limit=10)
    return [
        {
            "address": w.address,
            "label": w.label,
            "balance_eth": w.balance_eth,
            "tx_count": w.tx_count,
            "is_exchange": w.is_exchange,
            "last_active_timestamp": w.last_active_timestamp,
        }
        for w in whales
    ]


@router.get("/{address}/history")
async def wallet_history(address: str, limit: int = Query(50, ge=1, le=200)):
    """Get transaction history for a specific wallet."""
    txs = await get_wallet_transactions(address, limit)
    return [
        {
            "tx_hash": tx.tx_hash,
            "from_address": tx.from_address,
            "to_address": tx.to_address,
            "value_eth": tx.value_eth,
            "value_usd": tx.value_usd,
            "tx_timestamp": tx.tx_timestamp,
            "chain": tx.chain,
        }
        for tx in txs
    ]


@router.get("/{address}/profile")
async def wallet_profile(address: str):
    """Get wallet profile with AI behavior pattern."""
    wallet = await get_wallet_profile(address)
    if not wallet:
        return {"error": "Wallet not found"}
    return {
        "address": wallet.address,
        "label": wallet.label,
        "balance_eth": wallet.balance_eth,
        "balance_usd": wallet.balance_usd,
        "tx_count": wallet.tx_count,
        "is_exchange": wallet.is_exchange,
        "is_whale": wallet.is_whale,
        "behavior_pattern": wallet.behavior_pattern,
        "last_active_timestamp": wallet.last_active_timestamp,
    }
