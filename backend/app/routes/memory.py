from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.hindsight_service import get_all_memories, recall_memories, retain_memory

router = APIRouter(prefix="/api/memory", tags=["memory"])


class MemoryNoteInput(BaseModel):
    text: str
    memory_type: Optional[str] = "policy_note"
    supplier: Optional[str] = ""


@router.get("")
def list_memories():
    """Return all stored memories for the Hindsight Memory Center."""
    memories = get_all_memories()
    return {"count": len(memories), "memories": memories}


@router.get("/search")
async def search_memories(q: str = "", limit: int = 10):
    """Search memories by supplier or keyword."""
    results = await recall_memories(query=q, limit=limit)
    return {"query": q, "count": len(results), "memories": results}


@router.post("/note")
async def add_memory_note(payload: MemoryNoteInput):
    """Manually add a policy or supplier note into memory."""
    saved = await retain_memory(
        text=payload.text,
        memory_type=payload.memory_type or "policy_note",
        metadata={"supplier": payload.supplier} if payload.supplier else {},
    )
    return {"message": "Memory note saved", "memory": saved}