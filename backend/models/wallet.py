from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, BigInteger, Index
from sqlalchemy.sql import func
from models.database import Base


class Wallet(Base):
    __tablename__ = "wallets"

    id = Column(Integer, primary_key=True, index=True)
    address = Column(String(100), unique=True, index=True, nullable=False)
    label = Column(String(200), nullable=True)
    chain = Column(String(20), default="ethereum")
    balance_eth = Column(Float, default=0.0)
    balance_usd = Column(Float, default=0.0)
    tx_count = Column(Integer, default=0)
    is_exchange = Column(Boolean, default=False)
    is_whale = Column(Boolean, default=False)
    is_watchlisted = Column(Boolean, default=False)
    behavior_pattern = Column(String(200), nullable=True)
    last_active_timestamp = Column(BigInteger, nullable=True)
    first_seen_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    __table_args__ = (
        Index("idx_wallet_balance", balance_eth.desc()),
        Index("idx_wallet_watchlist", is_watchlisted, postgresql_where=(is_watchlisted == True)),
    )
