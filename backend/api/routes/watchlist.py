from fastapi import APIRouter
from models.database import get_db_session
from models.watchlist import WatchlistEntry
from sqlalchemy import select

router = APIRouter()


@router.get("")
async def get_watchlist():
    """Get user's watchlist."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(WatchlistEntry).order_by(WatchlistEntry.created_at.desc())
            )
            entries = result.scalars().all()
        return [
            {
                "id": e.id,
                "address": e.address,
                "label": e.label,
                "notes": e.notes,
            }
            for e in entries
        ]
    except Exception as e:
        return {"error": str(e)}


@router.post("/{address}")
async def add_to_watchlist(address: str, label: str = None, notes: str = None):
    """Add a wallet to the watchlist."""
    try:
        async with get_db_session() as session:
            # Check if already exists
            existing = await session.execute(
                select(WatchlistEntry).where(WatchlistEntry.address == address)
            )
            if existing.scalar_one_or_none():
                return {"status": "already_exists", "address": address}

            entry = WatchlistEntry(address=address, label=label, notes=notes)
            session.add(entry)

        return {"status": "added", "address": address}
    except Exception as e:
        return {"error": str(e)}


@router.delete("/{address}")
async def remove_from_watchlist(address: str):
    """Remove a wallet from the watchlist."""
    try:
        async with get_db_session() as session:
            result = await session.execute(
                select(WatchlistEntry).where(WatchlistEntry.address == address)
            )
            entry = result.scalar_one_or_none()
            if entry:
                await session.delete(entry)
                return {"status": "removed", "address": address}
            return {"status": "not_found", "address": address}
    except Exception as e:
        return {"error": str(e)}
