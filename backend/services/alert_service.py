from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from models.alert import Alert
from services.cache_service import get_cached_prices
from api.websocket import broadcast_alert
from services.ai_service import generate_whale_narrative
import logging
from datetime import datetime, timedelta
from sqlalchemy import select

logger = logging.getLogger(__name__)

# Alert threshold rules
ALERT_RULES = [
    {
        "id": "mega_whale",
        "name": "Mega Whale Movement",
        "condition": lambda tx: tx.value_eth >= 1000,
        "priority": "CRITICAL",
        "emoji": "🔴",
    },
    {
        "id": "large_whale",
        "name": "Large Whale Movement",
        "condition": lambda tx: 500 <= tx.value_eth < 1000,
        "priority": "HIGH",
        "emoji": "🟠",
    },
    {
        "id": "whale",
        "name": "Whale Transaction",
        "condition": lambda tx: 100 <= tx.value_eth < 500,
        "priority": "MEDIUM",
        "emoji": "🟡",
    },
    {
        "id": "exchange_inflow",
        "name": "Exchange Inflow Detected",
        "condition": lambda tx: tx.to_address in KNOWN_EXCHANGE_ADDRESSES,
        "priority": "HIGH",
        "emoji": "📥",
    },
    {
        "id": "exchange_outflow",
        "name": "Exchange Outflow Detected",
        "condition": lambda tx: tx.from_address in KNOWN_EXCHANGE_ADDRESSES,
        "priority": "HIGH",
        "emoji": "📤",
    },
]

KNOWN_EXCHANGE_ADDRESSES = {
    "0x28C6c06298d514Db089934071355E5743bf21d60",  # Binance
    "0xDFd5293D8e347dFe59E90eFd55b2956a1343963D",  # Coinbase
}

# Track alerted tx hashes to avoid duplicates
_alerted_hashes: set = set()


async def check_and_fire_alerts():
    """
    Checks recent transactions against alert rules.
    Fires WebSocket broadcasts for matched conditions.
    """
    try:
        async with get_db_session() as session:
            cutoff = datetime.utcnow() - timedelta(minutes=2)
            result = await session.execute(
                select(WhaleTransaction)
                .where(WhaleTransaction.created_at >= cutoff)
                .order_by(WhaleTransaction.value_eth.desc())
            )
            recent_txs = result.scalars().all()

        prices = await get_cached_prices()

        for tx in recent_txs:
            if tx.tx_hash in _alerted_hashes:
                continue

            tx_value_usd = tx.value_eth * prices.get("ETH", 3000)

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
                                price_change_24h=0.0,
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
                            "value_usd": tx_value_usd,
                            "timestamp": tx.tx_timestamp,
                            "ai_signal": ai_data.get("signal") if ai_data else None,
                            "ai_narrative": ai_data.get("narrative") if ai_data else None,
                            "ai_confidence": ai_data.get("confidence") if ai_data else None,
                            "message": f"{rule['emoji']} {rule['name']}: {tx.value_eth:.0f} ETH (${tx_value_usd:,.0f})",
                        }

                        await broadcast_alert(alert_payload)

                        # Persist alert
                        async with get_db_session() as session:
                            alert_record = Alert(
                                alert_id=alert_payload["id"],
                                rule_name=rule["name"],
                                priority=rule["priority"],
                                tx_hash=tx.tx_hash,
                                from_address=tx.from_address,
                                to_address=tx.to_address,
                                value_eth=tx.value_eth,
                                value_usd=tx_value_usd,
                                ai_signal=ai_data.get("signal") if ai_data else None,
                                ai_narrative=ai_data.get("narrative") if ai_data else None,
                                ai_confidence=ai_data.get("confidence") if ai_data else None,
                                tx_timestamp=tx.tx_timestamp,
                            )
                            session.add(alert_record)

                        _alerted_hashes.add(tx.tx_hash)
                        logger.info(
                            f"Alert fired: {rule['emoji']} {rule['name']} — {tx.value_eth:.0f} ETH"
                        )
                        break  # One alert per transaction

                except Exception as e:
                    logger.error(f"Alert rule check error: {e}")

    except Exception as e:
        logger.error(f"Alert engine error: {e}")


async def get_recent_alerts(limit: int = 100):
    """Get recent alerts from database."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(Alert)
                .order_by(Alert.created_at.desc())
                .limit(limit)
            )
            return result.scalars().all()
    except Exception as e:
        logger.error(f"Get alerts error: {e}")
        return []
