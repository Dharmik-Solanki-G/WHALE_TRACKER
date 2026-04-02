import asyncio
import httpx
from config import settings

async def main():
    wallet = "0x28C6c06298d514Db089934071355E5743bf21d60"
    params = {
        "module": "account",
        "action": "txlist",
        "address": wallet,
        "startblock": 0,
        "endblock": 99999999,
        "page": 1,
        "offset": 5,
        "sort": "desc",
        "apikey": settings.ETHERSCAN_API_KEY,
    }
    
    print(f"Using API Key: {settings.ETHERSCAN_API_KEY[:6]}...")
    async with httpx.AsyncClient() as client:
        resp = await client.get("https://api.etherscan.io/api", params=params)
        data = resp.json()
        print("Status:", data.get("status"))
        print("Message:", data.get("message"))
        print("Result length:", len(data.get("result", [])))
        if data.get("status") != "1":
            print(f"Raw Output: {data}")

if __name__ == "__main__":
    asyncio.run(main())
