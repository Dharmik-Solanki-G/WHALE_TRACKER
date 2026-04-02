import asyncio
from ingestion.etherscan_client import get_large_eth_transactions

async def main():
    try:
        print("Testing Etherscan API (>= 1.0 ETH)...")
        txs = await get_large_eth_transactions(1.0)
        print(f"Etherscan returned {len(txs)} large transactions")
        for tx in txs[:5]:
            print(f"- {tx['hash']}: {tx['value_eth']} ETH")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
