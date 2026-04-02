from fastapi import APIRouter
from services.graph_service import build_graph_topology, get_ego_network

router = APIRouter()


@router.get("/topology")
async def graph_topology():
    """Get full graph topology (nodes + edges) for 3D visualization."""
    return await build_graph_topology()


@router.get("/ego/{address}")
async def ego_network(address: str):
    """Get ego network (1-hop neighborhood) for a single wallet."""
    return await get_ego_network(address)
