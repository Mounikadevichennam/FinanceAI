import json
import os
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

import httpx
from dotenv import load_dotenv

load_dotenv()

HINDSIGHT_BASE_URL = os.getenv("HINDSIGHT_BASE_URL", "").rstrip("/")
HINDSIGHT_API_KEY = os.getenv("HINDSIGHT_API_KEY", "")

# Local fallback memory file so demo always works reliably
MEMORY_FILE = Path(__file__).resolve().parents[3] / "data" / "memory_store.json"


def _load_local_memory() -> List[Dict]:
    if not MEMORY_FILE.exists():
        MEMORY_FILE.parent.mkdir(parents=True, exist_ok=True)
        MEMORY_FILE.write_text("[]", encoding="utf-8")
        return []
    try:
        return json.loads(MEMORY_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return []


def _save_local_memory(items: List[Dict]) -> None:
    MEMORY_FILE.parent.mkdir(parents=True, exist_ok=True)
    MEMORY_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


async def retain_memory(
    text: str,
    memory_type: str = "invoice_event",
    metadata: Optional[Dict] = None,
) -> Dict:
    """Save an invoice or reviewer decision into memory (Hindsight + local fallback)."""
    entry = {
        "id": f"mem_{int(datetime.utcnow().timestamp() * 1000)}",
        "type": memory_type,
        "text": text,
        "metadata": metadata or {},
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }

    # 1. Always save locally for instant UI Memory Center proof
    items = _load_local_memory()
    items.insert(0, entry)
    _save_local_memory(items)

    # 2. If Hindsight API is configured, forward there too
    if HINDSIGHT_BASE_URL and HINDSIGHT_API_KEY and "your_" not in HINDSIGHT_BASE_URL:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                await client.post(
                    f"{HINDSIGHT_BASE_URL}/retain",
                    headers={"Authorization": f"Bearer {HINDSIGHT_API_KEY}"},
                    json={"content": text, "metadata": entry["metadata"]},
                )
        except Exception as e:
            entry["hindsight_sync"] = f"fallback_only ({e})"
    else:
        entry["hindsight_sync"] = "local_mode"

    return entry


async def recall_memories(query: str = "", limit: int = 10) -> List[Dict]:
    """Retrieve relevant past bills and decisions."""
    items = _load_local_memory()
    if not query:
        return items[:limit]

    q = query.lower()
    matched = [
        item
        for item in items
        if q in item.get("text", "").lower()
        or q in json.dumps(item.get("metadata", {})).lower()
    ]
    return matched[:limit] if matched else items[:limit]


def get_all_memories() -> List[Dict]:
    """Return all stored memories for the Hindsight Memory Center page."""
    return _load_local_memory()