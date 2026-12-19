import json
import os
from pathlib import Path
from typing import List, Optional
from urllib import error as urlerror
from urllib import request as urlrequest

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/chat", tags=["chat"])

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
INVOICES_FILE = DATA_DIR / "invoices.json"
MEMORY_FILE = DATA_DIR / "memory.json"


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []
    context_data: Optional[dict] = None


def _safe_load_json(path: Path, default):
    if not path.exists():
        return default
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if data is not None else default
    except Exception:
        return default


def _load_invoices_safe() -> list:
    data = _safe_load_json(INVOICES_FILE, [])
    if isinstance(data, list):
        return data
    if isinstance(data, dict) and isinstance(data.get("invoices"), list):
        return data["invoices"]
    return []


def _load_memory_safe() -> dict:
    data = _safe_load_json(MEMORY_FILE, {})
    return data if isinstance(data, dict) else {}


def _build_context_summary(context_data: Optional[dict] = None) -> str:
    if isinstance(context_data, dict):
        invoices = context_data.get("invoices") or []
        memories = context_data.get("memories") or []
    else:
        invoices = _load_invoices_safe()
        memory = _load_memory_safe()
        memories = (memory.get("vendor_rules") or []) + (memory.get("notes") or [])

    return (
        f"Live Invoices ({len(invoices)}): {json.dumps(invoices[:30], ensure_ascii=False)}\n"
        f"Live Memories ({len(memories)}): {json.dumps(memories[:20], ensure_ascii=False)}"
    )


def _post_groq_completion(
    api_key: str, model: str, messages: list
) -> tuple[Optional[str], Optional[str]]:
    url = "https://api.groq.com/openai/v1/chat/completions"
    payload = json.dumps(
        {
            "model": model,
            "messages": messages,
            "temperature": 0.3,
        }
    ).encode("utf-8")

    req = urlrequest.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "Finora-AP-Agent/1.0",
        },
        method="POST",
    )

    try:
        with urlrequest.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        choices = data.get("choices") or []
        content = ((choices[0].get("message") or {}).get("content") or "").strip()
        return (content or None), None
    except urlerror.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="ignore")
        print(f"[Chat Groq HTTP {exc.code}] {body}")
        code = "model_not_found" if "model_not_found" in body else f"http_{exc.code}"
        return None, code
    except Exception as exc:
        print(f"[Chat Groq Error] {exc}")
        return None, "error"


def _call_groq(message: str, history: List[ChatMessage], context: str) -> Optional[str]:
    api_key = (os.getenv("GROQ_API_KEY") or "").strip()
    if not api_key:
        return None

    primary_model = (os.getenv("GROQ_MODEL") or "openai/gpt-oss-120b").strip()
    candidates = [primary_model]
    for fallback_model in (
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "qwen/qwen3.8-27b",
    ):
        if fallback_model not in candidates:
            candidates.append(fallback_model)

    system_prompt = (
        "You are Finora, a concise Accounts Payable (AP) assistant. "
        "Answer using the live app context provided below. "
        "If an invoice ID matches one in Live Invoices, return its vendor, date, amount, status, and any remarks/reason.\n"
        f"{context}"
    )

    messages = [{"role": "system", "content": system_prompt}]
    for item in (history or [])[-6:]:
        role = "assistant" if item.role == "assistant" else "user"
        messages.append({"role": role, "content": item.content})
    messages.append({"role": "user", "content": message})

    for model in candidates:
        reply, err_code = _post_groq_completion(api_key, model, messages)
        if reply:
            return reply
        if err_code not in ("model_not_found", "http_400"):
            break

    return None


def _local_context_reply(message: str, context_data: Optional[dict] = None) -> str:
    q = message.lower()
    if isinstance(context_data, dict):
        invoices = context_data.get("invoices") or []
        memories = context_data.get("memories") or []
    else:
        invoices = _load_invoices_safe()
        memory = _load_memory_safe()
        memories = (memory.get("vendor_rules") or []) + (memory.get("notes") or [])

    for inv in invoices:
        inv_id = str(inv.get("id") or inv.get("invoice_number") or "").lower()
        if inv_id and inv_id in q:
            return (
                f"{inv.get('id') or inv.get('invoice_number')}: "
                f"Vendor={inv.get('vendor')}, Date={inv.get('date')}, "
                f"Amount={inv.get('amount')}, Status={inv.get('status')}."
            )

    if (
        "invoice" in q
        or "ivoice" in q
        or "pending" in q
        or "total" in q
        or "amount" in q
    ):
        pending = [
            i for i in invoices if str(i.get("status", "")).lower() != "approved"
        ]
        return (
            f"Currently there are {len(invoices)} invoice(s) in context, "
            f"with {len(pending)} non-approved item(s)."
        )

    if "memory" in q or "rule" in q or "vendor" in q:
        return f"Memory Center has {len(memories)} memory record(s) in context."

    if "reminder" in q or "due" in q or "email" in q:
        return (
            "Go to Payment Tracking -> Payment Reminders to save a reminder with IST date/time "
            "and send it via Brevo SMTP using Send Email."
        )

    return (
        "I can help you check invoice totals, pending approvals, vendor memory rules, "
        "and payment reminders. Ask me anything about your AP workflow!"
    )


@router.post("")
def chat_endpoint(payload: ChatRequest):
    msg = (payload.message or "").strip()
    if not msg:
        raise HTTPException(status_code=400, detail="Message is required.")

    context = _build_context_summary(payload.context_data)
    reply = _call_groq(msg, payload.history or [], context)
    if reply:
        return {"reply": reply, "source": "groq"}

    return {
        "reply": _local_context_reply(msg, payload.context_data),
        "source": "local-context",
    }