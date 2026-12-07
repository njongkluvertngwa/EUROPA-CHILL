"""
Python Fapshi Payment Gateway Client (MTN Mobile Money & Orange Money).
All Fapshi API credentials (apiuser, apikey, webhook secret) remain strictly
inside this Python backend and are never sent to the browser.
"""

import hmac
import secrets
from datetime import datetime, timezone
from typing import Optional

import httpx
from backend.config import (
    FAPSHI_API_KEY,
    FAPSHI_API_USER,
    FAPSHI_BASE_URL,
    FAPSHI_WEBHOOK_SECRET,
)
from backend.database import get_db, log_audit


async def initiate_fapshi_checkout(
    amount_fcfa: int,
    customer_phone: str,
    customer_name: str,
    order_ref: str,
    provider: str = "MTN",
    redirect_url: Optional[str] = None,
) -> dict:
    if amount_fcfa < 100:
        raise ValueError("Minimum Fapshi payment amount is 100 FCFA.")

    now = datetime.now(timezone.utc).isoformat()

    # Use real Fapshi API if credentials are configured
    if FAPSHI_API_USER and FAPSHI_API_KEY and "demo" not in FAPSHI_API_USER.lower():
        payload = {
            "amount": int(amount_fcfa),
            "userId": customer_phone,
            "externalId": order_ref,
            "message": f"Europa Chill Order {order_ref}",
        }
        if redirect_url:
            payload["redirectUrl"] = redirect_url

        headers = {
            "Content-Type": "application/json",
            "apiuser": FAPSHI_API_USER,
            "apikey": FAPSHI_API_KEY,
        }

        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                f"{FAPSHI_BASE_URL}/initiate-pay",
                json=payload,
                headers=headers,
            )

        if resp.status_code == 200:
            data = resp.json()
            trans_id = data.get("transId", "")
            link = data.get("link", "")
            if trans_id and link:
                with get_db() as conn:
                    conn.execute(
                        """
                        INSERT INTO payments (trans_id, order_ref, amount_fcfa, provider, phone, status, is_simulation, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, 'CREATED', 0, ?, ?)
                        """,
                        (trans_id, order_ref, amount_fcfa, provider, customer_phone, now, now),
                    )
                    conn.execute(
                        "UPDATE orders SET fapshi_trans_id = ? WHERE reference_code = ?",
                        (trans_id, order_ref),
                    )
                return {
                    "link": link,
                    "transId": trans_id,
                    "status": "CREATED",
                    "message": "Fapshi payment link generated.",
                    "isSimulation": False,
                }
        raise RuntimeError(f"Fapshi API returned HTTP {resp.status_code}")

    # Sandbox simulation when live merchant keys are not yet configured
    sim_trans_id = f"FAP-PY-{secrets.token_hex(4).upper()}"
    sim_link = f"https://checkout.fapshi.com/pay/{sim_trans_id}"

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO payments (trans_id, order_ref, amount_fcfa, provider, phone, status, is_simulation, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, 'CREATED', 1, ?, ?)
            """,
            (sim_trans_id, order_ref, amount_fcfa, provider, customer_phone, now, now),
        )
        conn.execute(
            "UPDATE orders SET fapshi_trans_id = ? WHERE reference_code = ?",
            (sim_trans_id, order_ref),
        )

    return {
        "link": sim_link,
        "transId": sim_trans_id,
        "status": "CREATED",
        "message": "Fapshi sandbox payment initialized via Python gateway.",
        "isSimulation": True,
    }


async def query_fapshi_payment_status(trans_id: str) -> dict:
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM payments WHERE trans_id = ?",
            (trans_id,),
        ).fetchone()

    if not row:
        return {"transId": trans_id, "status": "NOT_FOUND", "amount": 0}

    # If real transaction, query Fapshi API
    if not row["is_simulation"] and FAPSHI_API_USER and FAPSHI_API_KEY:
        headers = {"apiuser": FAPSHI_API_USER, "apikey": FAPSHI_API_KEY}
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"{FAPSHI_BASE_URL}/payment-status/{trans_id}",
                headers=headers,
            )
        if resp.status_code == 200:
            data = resp.json()
            new_status = data.get("status", row["status"])
            fin_id = data.get("financialTransId", "")
            now = datetime.now(timezone.utc).isoformat()
            with get_db() as conn:
                conn.execute(
                    "UPDATE payments SET status = ?, financial_trans_id = ?, updated_at = ? WHERE trans_id = ?",
                    (new_status, fin_id, now, trans_id),
                )
                if new_status == "SUCCESSFUL":
                    conn.execute(
                        "UPDATE orders SET payment_status = 'PAID' WHERE reference_code = ?",
                        (row["order_ref"],),
                    )
            return {
                "transId": trans_id,
                "status": new_status,
                "amount": row["amount_fcfa"],
                "financialTransId": fin_id,
            }

    # Simulation mode: mark as SUCCESSFUL after initiation
    now = datetime.now(timezone.utc).isoformat()
    fin_id = row["financial_trans_id"] or f"{row['provider']}-{secrets.randbelow(90000000) + 10000000}"
    with get_db() as conn:
        conn.execute(
            "UPDATE payments SET status = 'SUCCESSFUL', financial_trans_id = ?, updated_at = ? WHERE trans_id = ?",
            (fin_id, now, trans_id),
        )
        conn.execute(
            "UPDATE orders SET payment_status = 'PAID' WHERE reference_code = ?",
            (row["order_ref"],),
        )

    return {
        "transId": trans_id,
        "status": "SUCCESSFUL",
        "amount": row["amount_fcfa"],
        "financialTransId": fin_id,
    }


def verify_webhook_secret(header_secret: Optional[str]) -> bool:
    """Constant-time verification of Fapshi's x-wh-secret header."""
    if not FAPSHI_WEBHOOK_SECRET or not header_secret:
        return False
    return hmac.compare_digest(header_secret, FAPSHI_WEBHOOK_SECRET)
