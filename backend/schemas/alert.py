from pydantic import BaseModel
from typing import Optional


class AlertResponse(BaseModel):
    id: str
    rule: str
    priority: str
    emoji: str
    tx_hash: Optional[str] = None
    from_address: Optional[str] = None
    to_address: Optional[str] = None
    value_eth: Optional[float] = None
    value_usd: Optional[float] = None
    timestamp: Optional[int] = None
    ai_signal: Optional[str] = None
    ai_narrative: Optional[str] = None
    ai_confidence: Optional[float] = None


class CreateAlertRuleRequest(BaseModel):
    name: str
    min_eth: float = 100.0
    priority: str = "MEDIUM"
