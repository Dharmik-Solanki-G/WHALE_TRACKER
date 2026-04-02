from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from models.wallet import Wallet
from ingestion.etherscan_client import (
    get_large_eth_transactions,
    get_wallet_balance_eth,
    KNOWN_EXCHANGE_LABELS,
)
from services.cache_service import get_cached_prices
from api.websocket import broadcast_whale_event
from sqlalchemy import select
import logging
import time

logger = logging.getLogger(__name__)


async def process_new_transactions():
    """
    Main polling job: fetch new large transactions from Etherscan,
    store new ones in DB, update wallet records, broadcast via WebSocket.
    """
    try:
        transactions = await get_large_eth_transactions()
        prices = await get_cached_prices()
        eth_price = prices.get("ETH", 0)

        new_count = 0

        async with get_db_session() as session:
            for tx_data in transactions:
                # Check if already stored
                existing = await session.execute(
                    select(WhaleTransaction).where(
                        WhaleTransaction.tx_hash == tx_data["hash"]
                    )
                )
                if existing.scalar_one_or_none():
                    continue

                # Create transaction record
                whale_tx = WhaleTransaction(
                    tx_hash=tx_data["hash"],
                    from_address=tx_data["from_address"],
                    to_address=tx_data["to_address"],
                    value_eth=tx_data["value_eth"],
                    value_usd=tx_data["value_eth"] * eth_price if eth_price else None,
                    chain=tx_data["chain"],
                    block_number=tx_data.get("block_number"),
                    tx_timestamp=tx_data["timestamp"],
                )
                session.add(whale_tx)

                # Upsert sender wallet
                await _upsert_wallet(
                    session,
                    tx_data["from_address"],
                    tx_data["value_eth"],
                    tx_data["timestamp"],
                )

                # Upsert receiver wallet
                await _upsert_wallet(
                    session,
                    tx_data["to_address"],
                    tx_data["value_eth"],
                    tx_data["timestamp"],
                )

                # Broadcast to WebSocket clients
                event = {
                    "tx_hash": tx_data["hash"],
                    "from_address": tx_data["from_address"],
                    "to_address": tx_data["to_address"],
                    "value_eth": tx_data["value_eth"],
                    "value_usd": tx_data["value_eth"] * eth_price if eth_price else 0,
                    "chain": tx_data["chain"],
                    "timestamp": tx_data["timestamp"],
                }
                await broadcast_whale_event(event)
                new_count += 1

        if new_count > 0:
            logger.info(f"Processed {new_count} new whale transactions")

    except Exception as e:
        logger.error(f"Transaction processing error: {e}")


async def _upsert_wallet(session, address: str, value_eth: float, timestamp: int):
    """Create or update a wallet record."""
    try:
        result = await session.execute(
            select(Wallet).where(Wallet.address == address)
        )
        wallet = result.scalar_one_or_none()

        if wallet:
            wallet.tx_count = (wallet.tx_count or 0) + 1
            wallet.last_active_timestamp = timestamp
            if value_eth >= 1000:
                wallet.is_whale = True
        else:
            label = KNOWN_EXCHANGE_LABELS.get(address)
            is_exchange = address in KNOWN_EXCHANGE_LABELS
            wallet = Wallet(
                address=address,
                label=label,
                is_exchange=is_exchange,
                is_whale=value_eth >= 1000,
                tx_count=1,
                last_active_timestamp=timestamp,
            )
            session.add(wallet)

            # Fetch balance asynchronously (best effort)
            try:
                balance = await get_wallet_balance_eth(address)
                wallet.balance_eth = balance
            except Exception:
                pass

    except Exception as e:
        logger.error(f"Wallet upsert error for {address}: {e}")


async def get_top_whales(limit: int = 10):
    """Get the top N wallets by transaction activity in last 24h."""
    try:
        cutoff = int(time.time()) - 86400
        async with get_db_session() as session:
            result = await session.execute(
                select(Wallet)
                .where(Wallet.last_active_timestamp >= cutoff)
                .order_by(Wallet.tx_count.desc())
                .limit(limit)
            )
            return result.scalars().all()
    except Exception as e:
        logger.error(f"Top whales query error: {e}")
        return []


async def get_wallet_profile(address: str):
    """Get a single wallet's profile."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(Wallet).where(Wallet.address == address)
            )
            return result.scalar_one_or_none()
    except Exception as e:
        logger.error(f"Wallet profile query error: {e}")
        return None


async def get_wallet_transactions(address: str, limit: int = 50):
    """Get transaction history for a specific wallet address."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(WhaleTransaction)
                .where(
                    (WhaleTransaction.from_address == address)
                    | (WhaleTransaction.to_address == address)
                )
                .order_by(WhaleTransaction.tx_timestamp.desc())
                .limit(limit)
            )
            return result.scalars().all()
    except Exception as e:
        logger.error(f"Wallet transactions query error: {e}")
        return []
