from sqlalchemy import Column, String, Float, Integer, BigInteger, Boolean, DateTime, Text, Index
from sqlalchemy.sql import func
from models.database import Base


class WhaleTransaction(Base):
    __tablename__ = "whale_transactions"

    id = Column(Integer, primary_key=True, index=True)
    tx_hash = Column(String(100), unique=True, index=True, nullable=False)
    from_address = Column(String(100), index=True, nullable=False)
    to_address = Column(String(100), index=True, nullable=False)
    value_eth = Column(Float, nullable=False)
    value_usd = Column(Float, nullable=True)
    token_symbol = Column(String(20), default="ETH")
    chain = Column(String(20), default="ethereum")
    block_number = Column(BigInteger, nullable=True)
    tx_timestamp = Column(BigInteger, nullable=False)

    # AI analysis
    ai_narrative = Column(Text, nullable=True)
    ai_signal = Column(String(20), nullable=True)
    ai_confidence = Column(Float, nullable=True)

    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_watchlisted = Column(Boolean, default=False)

    __table_args__ = (
        Index("idx_whale_tx_timestamp", tx_timestamp.desc()),
        Index("idx_whale_tx_value", value_eth.desc()),
    )
