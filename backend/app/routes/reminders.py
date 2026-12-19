import json
import os
import smtplib
import uuid
from email.message import EmailMessage
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/reminders", tags=["reminders"])

REMINDERS_FILE = Path(__file__).resolve().parents[2] / "data" / "reminders.json"


class ReminderCreate(BaseModel):
    title: str
    due_date: str
    due_time: Optional[str] = "09:00"
    invoice_number: Optional[str] = ""
    notes: Optional[str] = ""


class SendReminderEmailPayload(BaseModel):
    to_email: str


def _load_reminders() -> list:
    if not REMINDERS_FILE.exists():
        return []
    try:
        data = json.loads(REMINDERS_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _save_reminders(items: list) -> None:
    REMINDERS_FILE.parent.mkdir(parents=True, exist_ok=True)
    REMINDERS_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


def _send_reminder_email(to_email: str, reminder: dict) -> bool:
    smtp_host = os.getenv("SMTP_HOST", "smtp-relay.brevo.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_pass = os.getenv("SMTP_PASS", "")
    smtp_from = os.getenv("SMTP_FROM", smtp_user)

    if not smtp_user or not smtp_pass:
        return False

    msg = EmailMessage()
    msg["Subject"] = f"Finora Payment Reminder: {reminder.get('title', 'Invoice Follow-up')}"
    msg["From"] = smtp_from
    msg["To"] = to_email
    msg.set_content(
        f"Hi,\n\n"
        f"This is a payment reminder from Finora:\n\n"
        f"Title: {reminder.get('title', '-')}\n"
        f"Invoice: {reminder.get('invoice_number') or '-'}\n"
        f"Due Date: {reminder.get('due_date') or '-'}\n"
        f"Due Time: {reminder.get('due_time') or '-'}\n"
        f"Notes: {reminder.get('notes') or '-'}\n\n"
        f"Please review and take action.\n\n"
        f"- Finora AP Agent"
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return True
    except Exception as exc:
        print(f"[Reminder Email Error] {exc}")
        return False


@router.get("")
def list_reminders():
    return {"reminders": _load_reminders()}


@router.post("")
def create_reminder(payload: ReminderCreate):
    title = payload.title.strip()
    if not title:
        raise HTTPException(status_code=400, detail="Reminder title is required.")

    items = _load_reminders()
    new_item = {
        "id": str(uuid.uuid4())[:8],
        "title": title,
        "due_date": payload.due_date.strip(),
        "due_time": (payload.due_time or "09:00").strip(),
        "invoice_number": (payload.invoice_number or "").strip(),
        "notes": (payload.notes or "").strip(),
        "completed": False,
    }
    items.insert(0, new_item)
    _save_reminders(items)
    return {"message": "Reminder created", "reminder": new_item}


@router.patch("/{reminder_id}/toggle")
def toggle_reminder(reminder_id: str):
    items = _load_reminders()
    for item in items:
        if item.get("id") == reminder_id:
            item["completed"] = not bool(item.get("completed"))
            _save_reminders(items)
            return {"message": "Reminder updated", "reminder": item}
    raise HTTPException(status_code=404, detail="Reminder not found.")


@router.post("/{reminder_id}/send-email")
def send_reminder_email_endpoint(reminder_id: str, payload: SendReminderEmailPayload):
    to_email = payload.to_email.strip()
    if not to_email or "@" not in to_email:
        raise HTTPException(status_code=400, detail="Valid recipient email is required.")

    items = _load_reminders()
    target = next((item for item in items if item.get("id") == reminder_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Reminder not found.")

    sent = _send_reminder_email(to_email, target)
    if not sent:
        raise HTTPException(status_code=500, detail="Could not send email. Check Brevo SMTP config in .env.")

    return {"message": f"Reminder email sent to {to_email}"}


@router.delete("/{reminder_id}")
def delete_reminder(reminder_id: str):
    items = _load_reminders()
    updated = [item for item in items if item.get("id") != reminder_id]
    if len(updated) == len(items):
        raise HTTPException(status_code=404, detail="Reminder not found.")
    _save_reminders(updated)
    return {"message": "Reminder deleted"}