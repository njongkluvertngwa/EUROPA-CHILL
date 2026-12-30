import os
import sys

# Ensure project root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from backend.config import BACKEND_INTERNAL_SECRET, DEBUG
from backend.database import init_db
from backend.main import app
from backend.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    normalize_cameroon_phone,
    sanitize_text,
    verify_password,
)


def run_security_audit_tests():
    assert DEBUG is False, "DEBUG must be False!"
    init_db()
    client = TestClient(app)
    headers = {"X-Internal-Secret": BACKEND_INTERNAL_SECRET} if BACKEND_INTERNAL_SECRET else {}

    # 1. Password hashing & constant-time verification
    h = hash_password("SuperStrongPass!2026")
    assert h.startswith("scrypt$16384$8$1$"), "Must use scrypt hashing"
    assert verify_password("SuperStrongPass!2026", h) is True
    assert verify_password("WrongPassword", h) is False

    # 2. JWT token & tampering defense
    tok = create_access_token(1, "europa_admin", "admin")
    decoded = decode_access_token(tok)
    assert decoded and decoded["role"] == "admin"
    tampered = tok[:-4] + "ABCD"
    assert decode_access_token(tampered) is None

    # 3. XSS sanitization & phone validation
    xss = sanitize_text('<script>alert("xss")</script>javascript:void(0)')
    assert "<script>" not in xss and "javascript:" not in xss
    assert normalize_cameroon_phone("+237 670-123-456") == "670123456"

    # 4. Swagger / OpenAPI disabled in production
    assert client.get("/docs", headers=headers).status_code == 404
    assert client.get("/openapi.json", headers=headers).status_code == 404

    # 5. RBAC protection on admin routes
    assert client.get("/admin/dashboard", headers=headers).status_code == 401
    cust_tok = create_access_token(99, "guest", "customer")
    assert client.get(
        "/admin/dashboard",
        headers={**headers, "Authorization": f"Bearer {cust_tok}"},
    ).status_code == 403
    admin_res = client.get(
        "/admin/dashboard",
        headers={**headers, "Authorization": f"Bearer {tok}"},
    )
    assert admin_res.status_code == 200

    # 6. Security headers check
    health_res = client.get("/health")
    assert health_res.status_code == 200
    assert health_res.headers.get("X-Content-Type-Options") == "nosniff"
    assert health_res.headers.get("X-Frame-Options") == "DENY"
    assert health_res.headers.get("Cache-Control") == "no-store"

    # 7. Authoritative pricing + sandbox payments must never settle themselves
    order_res = client.post(
        "/orders",
        headers=headers,
        json={
            "customer_name": "Bessong <b>Divine</b>",
            "customer_phone": "+237 670 112 233",
            "fulfillment_type": "delivery",
            "delivery_neighborhood": "Molyko (Aya Ave, UB Junction, Checkpoint)",
            "delivery_address": "Opposite UB Junction",
            "payment_method": "MTN Mobile Money (Sandbox)",
            "items": [{"item_id": "plantains-chicken-wings", "quantity": 2}],
        },
    )
    assert order_res.status_code == 200, order_res.text
    order_data = order_res.json()
    # 2 * 4500 + 500 delivery = 9500 FCFA
    assert order_data["total_fcfa"] == 9500

    pay_res = client.post(
        "/payments/sandbox/initiate",
        headers=headers,
        json={
            "order_ref": order_data["reference_code"],
            "customer_name": "Bessong Divine",
            "customer_phone": "670112233",
            "provider": "MTN",
        },
    )
    assert pay_res.status_code == 200, pay_res.text
    pay_data = pay_res.json()
    assert pay_data["amount"] == 9500
    assert pay_data["transId"].startswith("SBX-MTN-")

    status_res = client.get(f"/payments/sandbox/status/{pay_data['transId']}", headers=headers)
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "CREATED"
    assert status_res.json()["isSimulation"] is True
    dashboard = client.get(
        "/admin/dashboard",
        headers={**headers, "Authorization": f"Bearer {tok}"},
    ).json()
    created_order = next(
        order for order in dashboard["orders"]
        if order["reference_code"] == order_data["reference_code"]
    )
    assert created_order["payment_status"] == "PENDING"

    mismatched_phone_res = client.post(
        "/payments/sandbox/initiate",
        headers=headers,
        json={
            "order_ref": order_data["reference_code"],
            "customer_name": "Bessong Divine",
            "customer_phone": "670999999",
            "provider": "MTN",
        },
    )
    assert mismatched_phone_res.status_code == 403

    # 8. Internal secret enforcement
    if BACKEND_INTERNAL_SECRET:
        assert client.get("/admin/dashboard").status_code == 403

    print("ALL_PYTHON_SECURITY_TESTS_PASSED")


if __name__ == "__main__":
    run_security_audit_tests()
