"""
Sandbox Mobile Money gateway for MTN MoMo and Orange Money.

This module intentionally creates simulated transactions only. It never calls
an external payment provider or exposes merchant credentials.
"""

import secrets
from datetime import datetime, timezone

from backend.database import get_db


async def initiate_sandbox_checkout(
    amount_fcfa: int,
    customer_phone: str,
    customer_name: str,
    order_ref: str,
    provider: str = "MTN",
) -> dict:
    if amount_fcfa < 100:
        raise ValueError("Minimum sandbox payment amount is 100 FCFA.")

    now = datetime.now(timezone.utc).isoformat()
    trans_id = f"SBX-{provider}-{secrets.token_hex(5).upper()}"

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO payments (
                trans_id, order_ref, amount_fcfa, provider, phone, status,
                is_simulation, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, 'CREATED', 1, ?, ?)
            """,
            (trans_id, order_ref, amount_fcfa, provider, customer_phone, now, now),
        )
        conn.execute(
            "UPDATE orders SET gateway_trans_id = ? WHERE reference_code = ?",
            (trans_id, order_ref),
        )

    return {
        "link": "",
        "transId": trans_id,
        "status": "CREATED",
        "message": "Sandbox payment initialized.",
        "isSimulation": True,
        "provider": provider,
    }


async def query_sandbox_payment_status(trans_id: str) -> dict:
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM payments WHERE trans_id = ?",
            (trans_id,),
        ).fetchone()

    if not row:
        return {"transId": trans_id, "status": "NOT_FOUND", "amount": 0}

    return {
        "transId": trans_id,
        "status": row["status"],
        "amount": row["amount_fcfa"],
        "financialTransId": row["financial_trans_id"],
        "isSimulation": bool(row["is_simulation"]),
    }
