from pydantic import BaseModel
from typing import Optional


class AIAnalysisResponse(BaseModel):
    narrative: str
    signal: str
    confidence: float
    action_hint: str


class AIAnalysisRequest(BaseModel):
    wallet_address: str
    value_eth: Optional[float] = None
    from_addr: Optional[str] = None
    to_addr: Optional[str] = None
