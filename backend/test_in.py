import asyncio
from ingestion.etherscan_client import get_large_eth_transactions
from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from sqlalchemy import select

async def main():
    try:
        print("Testing Etherscan API...")
        txs = await get_large_eth_transactions(100.0)
        print(f"Etherscan returned {len(txs)} large transactions")
        for tx in txs[:3]:
            print(f"- {tx['hash']}: {tx['value_eth']} ETH")
            
        print("\nChecking database...")
        async with get_db_session() as s:
            res = await s.execute(select(WhaleTransaction).limit(5))
            db_txs = res.scalars().all()
            print(f"DB has {len(db_txs)} transactions (limit 5)")
            for tx in db_txs:
                print(f"- {tx.tx_hash}: {tx.value_eth} ETH")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
