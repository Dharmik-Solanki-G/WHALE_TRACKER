from models.database import get_db_session
from models.whale_transaction import WhaleTransaction
from models.wallet import Wallet
from services.cache_service import get_cached_graph_topology, cache_graph_topology
from schemas.graph import GraphNode, GraphEdge, GraphTopology
from sqlalchemy import select
import logging
import time

logger = logging.getLogger(__name__)


async def build_graph_topology() -> dict:
    """
    Build graph topology from recent transactions.
    Returns {nodes: [...], edges: [...]} for the 3D visualization.
    """
    # Check cache first
    cached = await get_cached_graph_topology()
    if cached:
        return cached

    try:
        async with get_db_session() as session:
            # Get recent transactions (last 24h)
            cutoff = int(time.time()) - 86400
            tx_result = await session.execute(
                select(WhaleTransaction)
                .where(WhaleTransaction.tx_timestamp >= cutoff)
                .order_by(WhaleTransaction.value_eth.desc())
                .limit(200)
            )
            transactions = tx_result.scalars().all()

            # Get all unique addresses
            addresses = set()
            for tx in transactions:
                addresses.add(tx.from_address)
                addresses.add(tx.to_address)

            # Fetch wallet data
            wallet_result = await session.execute(
                select(Wallet).where(Wallet.address.in_(list(addresses)))
            )
            wallets = {w.address: w for w in wallet_result.scalars().all()}

        now = int(time.time())
        one_hour_ago = now - 3600

        # Build nodes
        nodes = []
        for addr in addresses:
            wallet = wallets.get(addr)
            nodes.append(
                {
                    "id": addr,
                    "address": addr,
                    "label": wallet.label if wallet else None,
                    "balanceEth": wallet.balance_eth if wallet else 0.0,
                    "txCount": wallet.tx_count if wallet else 0,
                    "isExchange": wallet.is_exchange if wallet else False,
                    "isWhale": wallet.is_whale if wallet else False,
                    "isRecentlyActive": (
                        (wallet.last_active_timestamp or 0) >= one_hour_ago
                        if wallet
                        else False
                    ),
                    "lastActiveTimestamp": (
                        wallet.last_active_timestamp if wallet else None
                    ),
                }
            )

        # Build edges (aggregate by from-to pair)
        edge_map = {}
        for tx in transactions:
            key = f"{tx.from_address}-{tx.to_address}"
            if key in edge_map:
                edge_map[key]["valueEth"] += tx.value_eth
                edge_map[key]["txCount"] += 1
                edge_map[key]["isRecent"] = edge_map[key]["isRecent"] or (
                    tx.tx_timestamp >= one_hour_ago
                )
            else:
                edge_map[key] = {
                    "source": tx.from_address,
                    "target": tx.to_address,
                    "valueEth": tx.value_eth,
                    "txCount": 1,
                    "isRecent": tx.tx_timestamp >= one_hour_ago,
                }

        edges = list(edge_map.values())

        topology = {"nodes": nodes, "edges": edges}

        # Cache for 60s
        await cache_graph_topology(topology)

        return topology

    except Exception as e:
        logger.error(f"Graph topology build error: {e}")
        return {"nodes": [], "edges": []}


async def get_ego_network(address: str) -> dict:
    """Get the ego network (1-hop neighborhood) for a single wallet address."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(WhaleTransaction).where(
                    (WhaleTransaction.from_address == address)
                    | (WhaleTransaction.to_address == address)
                )
                .order_by(WhaleTransaction.value_eth.desc())
                .limit(50)
            )
            transactions = result.scalars().all()

        addresses = {address}
        for tx in transactions:
            addresses.add(tx.from_address)
            addresses.add(tx.to_address)

        async with get_db_session() as session:
            wallet_result = await session.execute(
                select(Wallet).where(Wallet.address.in_(list(addresses)))
            )
            wallets = {w.address: w for w in wallet_result.scalars().all()}

        now = int(time.time())
        one_hour_ago = now - 3600

        nodes = []
        for addr in addresses:
            wallet = wallets.get(addr)
            nodes.append(
                {
                    "id": addr,
                    "address": addr,
                    "label": wallet.label if wallet else None,
                    "balanceEth": wallet.balance_eth if wallet else 0.0,
                    "txCount": wallet.tx_count if wallet else 0,
                    "isExchange": wallet.is_exchange if wallet else False,
                    "isWhale": wallet.is_whale if wallet else False,
                    "isRecentlyActive": (
                        (wallet.last_active_timestamp or 0) >= one_hour_ago
                        if wallet
                        else False
                    ),
                    "lastActiveTimestamp": wallet.last_active_timestamp if wallet else None,
                }
            )

        edges = []
        for tx in transactions:
            edges.append(
                {
                    "source": tx.from_address,
                    "target": tx.to_address,
                    "valueEth": tx.value_eth,
                    "txCount": 1,
                    "isRecent": tx.tx_timestamp >= one_hour_ago,
                }
            )

        return {"nodes": nodes, "edges": edges}

    except Exception as e:
        logger.error(f"Ego network error: {e}")
        return {"nodes": [], "edges": []}
