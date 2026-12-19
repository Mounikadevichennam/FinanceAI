import csv
import io
import json
import os
from datetime import date, datetime
from pathlib import Path
from typing import Dict, List, Optional

from fastapi import APIRouter, File, UploadFile
from groq import Groq
from pydantic import BaseModel
from pypdf import PdfReader

from app.services.db_service import fetch_invoices_from_db, save_decision_to_db
from app.services.groq_service import analyze_invoice_with_groq
from app.services.hindsight_service import recall_memories, retain_memory

router = APIRouter(prefix="/api/invoices", tags=["invoices"])

CSV_FILE = Path(__file__).resolve().parents[3] / "data" / "invoices.csv"


class InvoiceInput(BaseModel):
    invoice_number: str
    supplier: str
    amount: float
    invoice_date: str
    due_date: str
    category: Optional[str] = "General"
    notes: Optional[str] = ""
    use_memory: bool = True


class DecisionInput(BaseModel):
    invoice_number: str
    supplier: str
    amount: float
    decision: str
    comment: Optional[str] = ""


def _load_csv_invoices() -> List[Dict]:
    if not CSV_FILE.exists():
        return []
    with CSV_FILE.open(mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = []
        for row in reader:
            row["amount"] = float(row.get("amount", 0) or 0)
            rows.append(row)
        return rows


def _run_rule_checks(invoice: Dict, history: List[Dict]) -> List[str]:
    alerts: List[str] = []
    inv_no = invoice["invoice_number"].strip().lower()
    supplier = invoice["supplier"].strip().lower()
    amount = float(invoice["amount"])

    for past in history:
        if (
            past.get("invoice_number", "").strip().lower() == inv_no
            and past.get("supplier", "").strip().lower() == supplier
        ):
            alerts.append(
                f"Duplicate alert: Invoice {invoice['invoice_number']} from {invoice['supplier']} was already recorded on {past.get('invoice_date')}."
            )
            break

    past_amounts = [
        float(p.get("amount", 0))
        for p in history
        if p.get("supplier", "").strip().lower() == supplier
        and p.get("invoice_number", "").strip().lower() != inv_no
    ]
    if past_amounts:
        avg_amount = sum(past_amounts) / len(past_amounts)
        if avg_amount > 0 and amount > avg_amount * 1.5:
            alerts.append(
                f"Price spike alert: ₹{amount:,.0f} is above past average ₹{avg_amount:,.0f} for {invoice['supplier']}."
            )

    try:
        due = datetime.strptime(invoice["due_date"], "%Y-%m-%d").date()
        if due < date.today():
            days_late = (date.today() - due).days
            alerts.append(f"Overdue alert: Invoice is {days_late} day(s) past due date.")
    except Exception:
        pass

    return alerts


def _extract_pdf_text(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    chunks = []
    for page in reader.pages:
        txt = page.extract_text() or ""
        if txt.strip():
            chunks.append(txt.strip())
    return "\n".join(chunks)


@router.get("")
def list_invoices():
    db_rows = fetch_invoices_from_db()
    rows = db_rows if db_rows else _load_csv_invoices()
    return {"count": len(rows), "invoices": rows}


@router.post("/extract")
async def extract_invoice_details(file: UploadFile = File(...)):
    raw_bytes = await file.read()
    filename = file.filename or "invoice.pdf"
    extracted_text = _extract_pdf_text(raw_bytes) if filename.lower().endswith(".pdf") else ""

    defaults = {
        "invoice_number": "INV-AUTO",
        "supplier": "Unknown Vendor",
        "amount": 0,
        "invoice_date": date.today().isoformat(),
        "due_date": date.today().isoformat(),
        "category": "General",
        "notes": f"Extracted from {filename}",
    }

    if not extracted_text.strip():
        return {
            "filename": filename,
            "extracted": defaults,
            "warning": "No readable text found in PDF (scanned image/receipt).",
        }

    api_key = os.getenv("GROQ_API_KEY", "")
    model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

    if not api_key or "your_" in api_key:
        return {"filename": filename, "extracted": defaults, "text_preview": extracted_text[:500]}

    client = Groq(api_key=api_key)
    prompt = (
        "Extract invoice fields from this receipt text and return ONLY valid JSON with keys: "
        "invoice_number, supplier, amount (number), invoice_date (YYYY-MM-DD), due_date (YYYY-MM-DD), category, notes.\n\n"
        f"Text:\n{extracted_text[:4000]}"
    )
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
    )
    content = (resp.choices[0].message.content or "").strip()
    if content.startswith("```"):
        content = content.strip("`").replace("json", "", 1).strip()

    try:
        parsed = json.loads(content)
    except Exception:
        parsed = {}

    merged = {**defaults, **{k: v for k, v in parsed.items() if v not in (None, "")}}
    try:
        merged["amount"] = float(merged["amount"])
    except Exception:
        merged["amount"] = 0

    return {"filename": filename, "extracted": merged}


@router.post("/verify")
async def verify_invoice(payload: InvoiceInput):
    invoice_data = payload.model_dump(exclude={"use_memory"})
    history = fetch_invoices_from_db() or _load_csv_invoices()
    alerts = _run_rule_checks(invoice_data, history)
    memories = await recall_memories(f"{payload.supplier} {payload.invoice_number}") if payload.use_memory else []
    verification = analyze_invoice_with_groq(invoice_data, alerts, memories, payload.use_memory)
    return {
        "invoice": invoice_data,
        "alerts": alerts,
        "memories_used": memories,
        "verification": verification,
    }


@router.post("/decide")
async def save_decision(payload: DecisionInput):
    db_saved = save_decision_to_db(payload.model_dump())
    memory_text = (
        f"Invoice {payload.invoice_number} from {payload.supplier} (₹{payload.amount}) "
        f"marked as {payload.decision}. Comment: {payload.comment or 'None'}"
    )
    await retain_memory(memory_text, memory_type="decision", metadata=payload.model_dump())
    return {"db_saved": db_saved, "decision": payload.model_dump()}