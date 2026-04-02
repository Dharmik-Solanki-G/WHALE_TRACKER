from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    NVIDIA_API_KEY: str = "nvapi-xxxxxxxxxxxxxxxxxxxx"
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1"
    NVIDIA_MODEL: str = "nvidia/llama-3.1-nemotron-70b-instruct"

    ETHERSCAN_API_KEY: str = "your_etherscan_key_here"
    COINGECKO_API_KEY: str = ""

    DATABASE_URL: str = "postgresql+asyncpg://whale:whale123@localhost:5433/whaledb"
    REDIS_URL: str = "redis://localhost:6379/0"

    WHALE_THRESHOLD_ETH: float = 5.0
    WHALE_THRESHOLD_BTC: float = 5.0
    POLL_INTERVAL_SECONDS: int = 30
    AI_NARRATIVE_COOLDOWN: int = 300

    CORS_ORIGINS: List[str] = ["http://localhost:5173"]
    SECRET_KEY: str = "change-me"

    class Config:
        env_file = "../.env"


settings = Settings()
