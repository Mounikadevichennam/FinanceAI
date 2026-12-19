import csv
from datetime import date, datetime
from pathlib import Path
from typing import Dict, List, Optional

from fastapi import APIRouter
from pydantic import BaseModel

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
    decision: str  # "Approve", "Hold", or "Exception"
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

    # 1. Duplicate invoice number check (same supplier + same invoice number)
    for past in history:
        if (
            past.get("invoice_number", "").strip().lower() == inv_no
            and past.get("supplier", "").strip().lower() == supplier
        ):
            alerts.append(
                f"Duplicate alert: Invoice {invoice['invoice_number']} from {invoice['supplier']} was already recorded on {past.get('invoice_date')}."
            )
            break

    # 2. Price spike check (compare against past average for same supplier)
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
                f"Price spike alert: ₹{amount:,.0f} is much higher than {invoice['supplier']}'s past average of ₹{avg_amount:,.0f}."
            )

    # 3. Overdue check
    try:
        due = datetime.strptime(invoice["due_date"], "%Y-%m-%d").date()
        if due < date.today():
            days_late = (date.today() - due).days
            alerts.append(
                f"Overdue alert: Due date {invoice['due_date']} passed {days_late} day(s) ago."
            )
    except ValueError:
        pass

    return alerts


@router.get("")
def list_invoices():
    """Return invoices from Supabase if available, else fallback to data/invoices.csv."""
    db_rows = fetch_invoices_from_db()
    if db_rows:
        return {"source": "supabase", "count": len(db_rows), "invoices": db_rows}

    invoices = _load_csv_invoices()
    return {"source": "csv_fallback", "count": len(invoices), "invoices": invoices}


@router.post("/verify")
async def verify_invoice(payload: InvoiceInput):
    """Verify an invoice using rule checks, optional Hindsight memory, and Groq AI."""
    invoice_data = payload.model_dump(exclude={"use_memory"})
    history = fetch_invoices_from_db() or _load_csv_invoices()

    alerts = _run_rule_checks(invoice_data, history)
    memories = (
        await recall_memories(query=payload.supplier, limit=6)
        if payload.use_memory
        else []
    )

    ai_result = analyze_invoice_with_groq(
        invoice=invoice_data,
        alerts=alerts,
        memories=memories,
        use_memory=payload.use_memory,
    )

    return {
        "invoice": invoice_data,
        "use_memory": payload.use_memory,
        "alerts": alerts,
        "memories_used": memories,
        "verification": ai_result,
    }


@router.post("/decide")
async def save_decision(payload: DecisionInput):
    """Save reviewer's Approve/Hold/Exception decision into Hindsight memory and Supabase."""
    text = (
        f"Reviewer marked invoice {payload.invoice_number} from {payload.supplier} "
        f"(₹{payload.amount:,.0f}) as {payload.decision}."
    )
    if payload.comment:
        text += f" Note: {payload.comment}"

    saved = await retain_memory(
        text=text,
        memory_type="reviewer_decision",
        metadata=payload.model_dump(),
    )

    db_saved = save_decision_to_db(
        invoice_number=payload.invoice_number,
        supplier=payload.supplier,
        amount=payload.amount,
        decision=payload.decision,
        comment=payload.comment or "",
    )

    return {
        "message": "Decision saved to memory",
        "db_saved": db_saved,
        "memory": saved,
    }