import httpx
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)
BLOCKCHAIN_INFO_BASE = "https://blockchain.info"


async def get_recent_btc_transactions(min_btc: float = 5.0) -> List[Dict[str, Any]]:
    """
    Fetch recent large BTC transactions from Blockchain.info.
    Note: No API key needed.
    """
    transactions = []

    async with httpx.AsyncClient(timeout=20.0) as client:
        try:
            # Get latest unconfirmed transactions
            resp = await client.get(f"{BLOCKCHAIN_INFO_BASE}/unconfirmed-transactions?format=json")
            data = resp.json()

            for tx in data.get("txs", [])[:100]:
                total_output_btc = sum(out.get("value", 0) for out in tx.get("out", [])) / 1e8
                if total_output_btc >= min_btc:
                    from_addrs = []
                    for inp in tx.get("inputs", []):
                        prev = inp.get("prev_out", {})
                        addr = prev.get("addr")
                        if addr:
                            from_addrs.append(addr)

                    to_addrs = []
                    for out in tx.get("out", []):
                        addr = out.get("addr")
                        if addr:
                            to_addrs.append(addr)

                    transactions.append(
                        {
                            "hash": tx.get("hash", ""),
                            "from_address": from_addrs[0] if from_addrs else "unknown",
                            "to_address": to_addrs[0] if to_addrs else "unknown",
                            "value_btc": total_output_btc,
                            "timestamp": tx.get("time", 0),
                            "chain": "bitcoin",
                        }
                    )
        except Exception as e:
            logger.error(f"Blockchain.info fetch error: {e}")

    return transactions


async def get_btc_address_balance(address: str) -> float:
    """Returns BTC balance of an address in BTC."""
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            resp = await client.get(f"{BLOCKCHAIN_INFO_BASE}/balance?active={address}")
            data = resp.json()
            balance_sat = data.get(address, {}).get("final_balance", 0)
            return balance_sat / 1e8
        except Exception as e:
            logger.error(f"BTC balance fetch error: {e}")
            return 0.0
