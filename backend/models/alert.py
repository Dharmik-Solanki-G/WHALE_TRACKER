from sqlalchemy import Column, String, Float, Integer, DateTime, Text, BigInteger
from sqlalchemy.sql import func
from models.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(String(100), unique=True, index=True, nullable=False)
    rule_name = Column(String(200), nullable=False)
    priority = Column(String(20), nullable=False)
    tx_hash = Column(String(100), nullable=True)
    from_address = Column(String(100), nullable=True)
    to_address = Column(String(100), nullable=True)
    value_eth = Column(Float, nullable=True)
    value_usd = Column(Float, nullable=True)
    ai_signal = Column(String(20), nullable=True)
    ai_narrative = Column(Text, nullable=True)
    ai_confidence = Column(Float, nullable=True)
    tx_timestamp = Column(BigInteger, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
