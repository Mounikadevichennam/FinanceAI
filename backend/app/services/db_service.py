import os
from typing import Dict, List, Optional

import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "")


def _get_conn():
    if not DATABASE_URL or "your_" in DATABASE_URL:
        return None
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)


def init_db() -> bool:
    """Create Finora tables in Supabase PostgreSQL if they don't exist."""
    conn = None
    try:
        conn = _get_conn()
        if not conn:
            return False
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS invoices (
                    id SERIAL PRIMARY KEY,
                    invoice_number VARCHAR(100) NOT NULL,
                    supplier VARCHAR(200) NOT NULL,
                    amount NUMERIC(12, 2) NOT NULL,
                    invoice_date DATE,
                    due_date DATE,
                    category VARCHAR(100) DEFAULT 'General',
                    notes TEXT DEFAULT '',
                    status VARCHAR(50) DEFAULT 'Pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS decisions (
                    id SERIAL PRIMARY KEY,
                    invoice_number VARCHAR(100) NOT NULL,
                    supplier VARCHAR(200) NOT NULL,
                    amount NUMERIC(12, 2) NOT NULL,
                    decision VARCHAR(50) NOT NULL,
                    comment TEXT DEFAULT '',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)
        conn.commit()
        return True
    except Exception as e:
        print(f"[DB init warning] {e}")
        return False
    finally:
        if conn:
            conn.close()


def fetch_invoices_from_db() -> Optional[List[Dict]]:
    conn = None
    try:
        conn = _get_conn()
        if not conn:
            return None
        with conn.cursor() as cur:
            cur.execute(
                "SELECT invoice_number, supplier, amount::float, "
                "invoice_date::text, due_date::text, category, notes, status "
                "FROM invoices ORDER BY id DESC;"
            )
            return [dict(r) for r in cur.fetchall()]
    except Exception as e:
        print(f"[DB fetch error] {e}")
        return None
    finally:
        if conn:
            conn.close()


def save_decision_to_db(
    invoice_number: str,
    supplier: str,
    amount: float,
    decision: str,
    comment: str = "",
) -> bool:
    conn = None
    try:
        conn = _get_conn()
        if not conn:
            return False
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO decisions (invoice_number, supplier, amount, decision, comment)
                VALUES (%s, %s, %s, %s, %s);
                """,
                (invoice_number, supplier, amount, decision, comment),
            )
        conn.commit()
        return True
    except Exception as e:
        print(f"[DB decision save error] {e}")
        return False
    finally:
        if conn:
            conn.close()