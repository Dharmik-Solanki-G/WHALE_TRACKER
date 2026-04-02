from openai import AsyncOpenAI
from config import settings
from typing import Dict, Any, Optional
import logging
import time
import json

logger = logging.getLogger(__name__)

# NVIDIA NIM uses the OpenAI-compatible SDK
nvidia_client = AsyncOpenAI(
    base_url=settings.NVIDIA_BASE_URL,
    api_key=settings.NVIDIA_API_KEY,
)

# Cooldown tracker: wallet_address -> last_called_timestamp
_narrative_cooldowns: Dict[str, float] = {}


async def generate_whale_narrative(
    wallet_address: str,
    value_eth: float,
    from_addr: str,
    to_addr: str,
    current_price: float,
    price_change_24h: float,
    historical_pattern: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Uses NVIDIA NIM (Nemotron-70B) to generate a market intelligence narrative
    for a large whale transaction.

    Returns:
        {
          "narrative": str,         # 2-3 sentence intelligence brief
          "signal": str,            # "BULLISH" | "BEARISH" | "NEUTRAL"
          "confidence": float,      # 0.0 - 1.0
          "action_hint": str        # Brief trading implication
        }
    """
    # Enforce cooldown per wallet
    now = time.time()
    last_called = _narrative_cooldowns.get(wallet_address, 0)
    if now - last_called < settings.AI_NARRATIVE_COOLDOWN:
        return {
            "narrative": "Monitoring wallet movement. AI analysis on cooldown.",
            "signal": "NEUTRAL",
            "confidence": 0.5,
            "action_hint": "Wait for next AI cycle.",
        }

    _narrative_cooldowns[wallet_address] = now

    system_prompt = """You are a crypto market intelligence analyst specializing in whale wallet behavior analysis.
You analyze large blockchain transactions and generate concise, actionable market intelligence.
Your analysis is data-driven, professional, and never gives financial advice — only pattern observations.
Always respond in valid JSON only. No markdown, no explanation outside the JSON."""

    user_prompt = f"""Analyze this whale transaction and generate market intelligence:

TRANSACTION DATA:
- Wallet: {wallet_address[:10]}...{wallet_address[-6:]}
- Movement: {value_eth:.2f} ETH (${value_eth * current_price:,.0f} USD)
- From: {from_addr[:10]}...{from_addr[-6:]}
- To: {to_addr[:10]}...{to_addr[-6:]}
- Current ETH Price: ${current_price:,.2f}
- 24h Price Change: {price_change_24h:+.2f}%
- Historical Pattern: {historical_pattern or "No prior data"}

Generate market intelligence JSON with exactly these fields:
{{
  "narrative": "2-3 sentences describing what this whale movement likely means based on the data",
  "signal": "BULLISH or BEARISH or NEUTRAL",
  "confidence": 0.0 to 1.0,
  "action_hint": "One sentence describing what traders might watch for"
}}"""

    try:
        response = await nvidia_client.chat.completions.create(
            model=settings.NVIDIA_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            max_tokens=400,
            temperature=0.3,  # Low temp for consistent analytical output
        )

        content = response.choices[0].message.content.strip()

        # Strip any accidental markdown fences
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        if content.endswith("```"):
            content = content[:-3].strip()

        result = json.loads(content)
        logger.info(
            f"AI narrative generated for {wallet_address[:10]}... Signal: {result.get('signal')}"
        )
        return result

    except Exception as e:
        logger.error(f"NVIDIA NIM API error: {e}")
        return {
            "narrative": f"Large transaction detected: {value_eth:.2f} ETH moved. Pattern analysis unavailable.",
            "signal": "NEUTRAL",
            "confidence": 0.5,
            "action_hint": "Monitor price action in next 1-4 hours.",
        }


async def analyze_wallet_pattern(
    wallet_address: str, transaction_history: list
) -> str:
    """
    Analyzes a wallet's historical transaction pattern to identify behavior type.
    Returns a brief pattern description: "Pre-dump distributor", "Accumulator", etc.
    """
    if len(transaction_history) < 3:
        return "Insufficient data for pattern analysis"

    history_summary = "\n".join(
        [
            f"- {tx['timestamp']}: {tx['value_eth']:.1f} ETH {tx['direction']}"
            for tx in transaction_history[-10:]
        ]
    )

    try:
        response = await nvidia_client.chat.completions.create(
            model=settings.NVIDIA_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": f"""Classify this crypto wallet's behavior pattern in 5 words max:

Transaction history:
{history_summary}

Respond with ONLY the pattern label. Examples: "Pre-dump distributor", "Long-term accumulator", "Exchange arb trader", "DeFi yield farmer".""",
                }
            ],
            max_tokens=20,
            temperature=0.1,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Pattern analysis error: {e}")
        return "Unknown pattern"
