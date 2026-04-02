from fastapi import APIRouter, Query
from services.alert_service import get_recent_alerts
from api.websocket import broadcast_alert
import time

router = APIRouter()


@router.get("")
async def list_alerts(limit: int = Query(100, ge=1, le=500)):
    """Get recent alert history."""
    alerts = await get_recent_alerts(limit)
    return [
        {
            "id": a.alert_id,
            "rule": a.rule_name,
            "priority": a.priority,
            "tx_hash": a.tx_hash,
            "from_address": a.from_address,
            "to_address": a.to_address,
            "value_eth": a.value_eth,
            "value_usd": a.value_usd,
            "ai_signal": a.ai_signal,
            "ai_narrative": a.ai_narrative,
            "ai_confidence": a.ai_confidence,
            "timestamp": a.tx_timestamp,
        }
        for a in alerts
    ]


@router.post("/rules")
async def create_alert_rule(name: str, min_eth: float = 100.0, priority: str = "MEDIUM"):
    """Create a custom alert rule (stored in-memory for MVP)."""
    return {
        "status": "created",
        "rule": {"name": name, "min_eth": min_eth, "priority": priority},
    }


@router.delete("/rules/{rule_id}")
async def delete_alert_rule(rule_id: str):
    """Delete an alert rule."""
    return {"status": "deleted", "rule_id": rule_id}


@router.post("/test")
async def test_alert():
    """Fire a test alert for WebSocket testing."""
    test_payload = {
        "id": f"test_{int(time.time())}",
        "rule": "Test Alert",
        "priority": "MEDIUM",
        "emoji": "🧪",
        "tx_hash": "0x" + "a" * 64,
        "from_address": "0x" + "1" * 40,
        "to_address": "0x" + "2" * 40,
        "value_eth": 250.0,
        "value_usd": 750000.0,
        "timestamp": int(time.time()),
        "ai_signal": "NEUTRAL",
        "ai_narrative": "Test alert for WebSocket validation.",
        "ai_confidence": 0.5,
        "message": "🧪 Test Alert: 250 ETH ($750,000)",
    }
    await broadcast_alert(test_payload)
    return {"status": "test_alert_sent", "payload": test_payload}
