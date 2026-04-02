from pydantic import BaseModel
from typing import Optional, List


class GraphNode(BaseModel):
    id: str
    address: str
    label: Optional[str] = None
    balanceEth: float = 0.0
    txCount: int = 0
    isExchange: bool = False
    isWhale: bool = False
    isRecentlyActive: bool = False
    lastActiveTimestamp: Optional[int] = None


class GraphEdge(BaseModel):
    source: str
    target: str
    valueEth: float = 0.0
    txCount: int = 1
    isRecent: bool = False


class GraphTopology(BaseModel):
    nodes: List[GraphNode] = []
    edges: List[GraphEdge] = []
