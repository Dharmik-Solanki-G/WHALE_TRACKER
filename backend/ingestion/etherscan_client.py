import httpx
from config import settings
from typing import List, Dict, Any
import logging
import asyncio

logger = logging.getLogger(__name__)

ETHERSCAN_BASE = "https://api.etherscan.io/v2/api"

# Known whale wallets to track (seed list)
KNOWN_WHALE_WALLETS = [
    "0x28C6c06298d514Db089934071355E5743bf21d60",  # Binance hot wallet
    "0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549",  # Binance cold
    "0xDFd5293D8e347dFe59E90eFd55b2956a1343963D",  # Coinbase
    "0xA090e606E30bD747d4E6245a1517EbE430F0057e",  # Kraken
    "0x8315177aB297bA92A06054cE80a67Ed4DBd7ed3a",  # Arbitrum bridge
]

KNOWN_EXCHANGE_LABELS = {
    "0x28C6c06298d514Db089934071355E5743bf21d60": "Binance Hot Wallet",
    "0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549": "Binance Cold Wallet",
    "0xDFd5293D8e347dFe59E90eFd55b2956a1343963D": "Coinbase",
    "0xA090e606E30bD747d4E6245a1517EbE430F0057e": "Kraken",
    "0x8315177aB297bA92A06054cE80a67Ed4DBd7ed3a": "Arbitrum Bridge",
}


async def get_large_eth_transactions(min_value_eth: float = 100.0) -> List[Dict[str, Any]]:
    """
    Fetch recent large ETH transactions from Etherscan.
    Uses the txlist endpoint for whale detection.
    Returns normalized transaction dicts.
    """
    transactions = []
    min_value_wei = int(min_value_eth * 1e18)

    async with httpx.AsyncClient(timeout=30.0) as client:
        for wallet in KNOWN_WHALE_WALLETS:
            try:
                params = {
                    "chainid": "1",
                    "module": "account",
                    "action": "txlist",
                    "address": wallet,
                    "startblock": 0,
                    "endblock": 99999999,
                    "page": 1,
                    "offset": 1000,
                    "sort": "desc",
                    "apikey": settings.ETHERSCAN_API_KEY,
                }
                resp = await client.get(ETHERSCAN_BASE, params=params)
                data = resp.json()

                if data.get("status") == "1":
                    for tx in data["result"]:
                        value_wei = int(tx.get("value", 0))
                        if value_wei >= min_value_wei:
                            transactions.append(
                                {
                                    "hash": tx["hash"],
                                    "from_address": tx["from"],
                                    "to_address": tx["to"],
                                    "value_eth": value_wei / 1e18,
                                    "timestamp": int(tx["timeStamp"]),
                                    "block_number": int(tx["blockNumber"]),
                                    "chain": "ethereum",
                                    "gas_used": int(tx.get("gasUsed", 0)),
                                }
                            )

                # Rate limit: max 5 req/s
                await asyncio.sleep(0.2)

            except Exception as e:
                logger.error(f"Etherscan fetch error for {wallet}: {e}")

    # Deduplicate by hash
    seen = set()
    unique_txs = []
    for tx in transactions:
        if tx["hash"] not in seen:
            seen.add(tx["hash"])
            unique_txs.append(tx)

    return unique_txs


async def get_wallet_balance_eth(address: str) -> float:
    """Returns ETH balance of a wallet in ETH."""
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            params = {
                "chainid": "1",
                "module": "account",
                "action": "balance",
                "address": address,
                "tag": "latest",
                "apikey": settings.ETHERSCAN_API_KEY,
            }
            resp = await client.get(ETHERSCAN_BASE, params=params)
            data = resp.json()
            if data.get("status") == "1":
                return int(data["result"]) / 1e18
        except Exception as e:
            logger.error(f"Balance fetch error: {e}")
    return 0.0


async def get_token_transfers_large(min_usd_value: float = 100000.0) -> List[Dict[str, Any]]:
    """
    Fetch large ERC-20 token transfers (USDT, USDC, WETH) from Etherscan.
    """
    USDT_CONTRACT = "0xdAC17F958D2ee523a2206206994597C13D831ec7"
    transfers = []

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            params = {
                "chainid": "1",
                "module": "account",
                "action": "tokentx",
                "contractaddress": USDT_CONTRACT,
                "page": 1,
                "offset": 50,
                "sort": "desc",
                "apikey": settings.ETHERSCAN_API_KEY,
            }
            resp = await client.get(ETHERSCAN_BASE, params=params)
            data = resp.json()

            if data.get("status") == "1":
                for tx in data["result"]:
                    decimals = int(tx.get("tokenDecimal", 6))
                    value = int(tx.get("value", 0)) / (10**decimals)
                    if value >= min_usd_value:
                        transfers.append(
                            {
                                "hash": tx["hash"],
                                "from_address": tx["from"],
                                "to_address": tx["to"],
                                "value_usd": value,
                                "token_symbol": tx.get("tokenSymbol", "UNKNOWN"),
                                "timestamp": int(tx["timeStamp"]),
                                "chain": "ethereum",
                            }
                        )
        except Exception as e:
            logger.error(f"Token transfer fetch error: {e}")

    return transfers
