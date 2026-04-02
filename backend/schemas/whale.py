from pydantic import BaseModel
from typing import Optional


class WhaleTransactionResponse(BaseModel):
    id: int
    tx_hash: str
    from_address: str
    to_address: str
    value_eth: float
    value_usd: Optional[float] = None
    token_symbol: str = "ETH"
    chain: str = "ethereum"
    block_number: Optional[int] = None
    tx_timestamp: int
    ai_narrative: Optional[str] = None
    ai_signal: Optional[str] = None
    ai_confidence: Optional[float] = None

    class Config:
        from_attributes = True


class WalletResponse(BaseModel):
    id: int
    address: str
    label: Optional[str] = None
    chain: str = "ethereum"
    balance_eth: float = 0.0
    balance_usd: float = 0.0
    tx_count: int = 0
    is_exchange: bool = False
    is_whale: bool = False
    is_watchlisted: bool = False
    behavior_pattern: Optional[str] = None
    last_active_timestamp: Optional[int] = None

    class Config:
        from_attributes = True


class TopWhaleResponse(BaseModel):
    address: str
    label: Optional[str] = None
    balance_eth: float = 0.0
    tx_count: int = 0
    is_exchange: bool = False
    last_active_timestamp: Optional[int] = None
