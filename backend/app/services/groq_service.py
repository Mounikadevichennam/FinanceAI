import json
import os
from typing import Dict, List

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")


def _fallback_explanation(
    invoice: Dict,
    alerts: List[str],
    memories: List[Dict],
    use_memory: bool,
) -> Dict:
    """Clean deterministic fallback if Groq API key is missing or fails."""
    if alerts:
        status = "Overdue" if any("overdue" in a.lower() for a in alerts) else "Needs Verification"
        reason = " | ".join(alerts)
        suggested_action = "Hold for manual review before payment."
    else:
        status = "Normal"
        reason = "No duplicate, overdue, or unusual price spike detected."
        suggested_action = "Safe to approve for payment."

    if use_memory and memories:
        reason += f" (Checked against {len(memories)} past memory note(s).)"

    return {
        "status": status,
        "reason": reason,
        "suggested_action": suggested_action,
        "risk_score": min(100, 20 + len(alerts) * 35),
        "engine": "fallback_rules",
    }


def analyze_invoice_with_groq(
    invoice: Dict,
    alerts: List[str],
    memories: List[Dict],
    use_memory: bool = True,
) -> Dict:
    """Use Groq to produce a structured, explainable AP verification result."""
    if not GROQ_API_KEY or "your_" in GROQ_API_KEY:
        return _fallback_explanation(invoice, alerts, memories, use_memory)

    memory_block = (
        "\n".join(f"- [{m.get('type', 'note')}] {m.get('text', '')}" for m in memories[:6])
        if (use_memory and memories)
        else "Memory is OFF (no past history provided)."
    )

    alert_block = "\n".join(f"- {a}" for a in alerts) if alerts else "None"

    prompt = f"""You are Finora, an Accounts Payable (AP) verification AI agent.
Analyze this incoming invoice and return ONLY valid JSON with these exact keys:
- "status": one of "Normal", "Needs Verification", or "Overdue"
- "reason": short, clear 1-2 sentence explanation for a finance reviewer
- "suggested_action": short next step (e.g., "Approve for payment", "Hold and verify duplicate", "Escalate price hike to manager")
- "risk_score": integer from 0 to 100

Invoice:
{json.dumps(invoice, indent=2)}

Rule-based alerts detected:
{alert_block}

Past Hindsight Memories ({'ON' if use_memory else 'OFF'}):
{memory_block}
"""

    try:
        client = Groq(api_key=GROQ_API_KEY)
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": "Respond strictly with valid JSON."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.1,
            max_tokens=300,
        )
        raw = response.choices[0].message.content.strip()

        # Strip markdown code fences if model wraps JSON
        if raw.startswith("```"):
            raw = raw.strip("`").replace("json", "", 1).strip()

        parsed = json.loads(raw)
        return {
            "status": parsed.get("status", "Needs Verification"),
            "reason": parsed.get("reason", "Verification completed."),
            "suggested_action": parsed.get("suggested_action", "Review invoice details."),
            "risk_score": int(parsed.get("risk_score", 50)),
            "engine": "groq",
        }
    except Exception:
        return _fallback_explanation(invoice, alerts, memories, use_memory)