import json
import secrets
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from backend.config import ALLOWED_ORIGINS, BACKEND_INTERNAL_SECRET, DEBUG
from backend.database import get_db, init_db, log_audit
from backend.menu_catalog import compute_authoritative_order_total
from backend.payment_gateway import (
    initiate_fapshi_checkout,
    query_fapshi_payment_status,
    verify_webhook_secret,
)
from backend.rate_limit import rate_limiter
from backend.security import (
    create_access_token,
    decode_access_token,
    normalize_cameroon_phone,
    sanitize_text,
    validate_reference_code,
    verify_password,
)

app = FastAPI(
    title="Europa Chill Secure API",
    debug=DEBUG,
    docs_url="/docs" if DEBUG else None,
    redoc_url="/redoc" if DEBUG else None,
    openapi_url="/openapi.json" if DEBUG else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Internal-Secret"],
)


@app.on_event("startup")
def on_startup() -> None:
    init_db()


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    path = request.url.path

    # Enforce internal proxy secret on non-health/non-webhook routes if configured
    if BACKEND_INTERNAL_SECRET and path not in ("/health", "/payments/fapshi/webhook"):
        incoming_secret = request.headers.get("X-Internal-Secret", "")
        if not secrets.compare_digest(incoming_secret, BACKEND_INTERNAL_SECRET):
            return JSONResponse(status_code=403, content={"detail": "Forbidden"})

    # Route-specific rate limiting
    if path == "/auth/login":
        allowed, retry = rate_limiter.check(f"login:{client_ip}", max_requests=5, window_seconds=900)
    elif path.startswith("/payments/"):
        allowed, retry = rate_limiter.check(f"pay:{client_ip}", max_requests=10, window_seconds=60)
    elif path in ("/orders", "/reservations"):
        allowed, retry = rate_limiter.check(f"order:{client_ip}", max_requests=15, window_seconds=60)
    else:
        allowed, retry = rate_limiter.check(f"gen:{client_ip}", max_requests=60, window_seconds=60)

    if not allowed:
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please slow down."},
            headers={"Retry-After": str(retry)},
        )

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Cache-Control"] = "no-store"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response


# ==================== PYDANTIC SCHEMAS (Strict extra="forbid") ====================

class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=3, max_length=64)
    password: str = Field(min_length=8, max_length=128)


class OrderItemInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    item_id: str = Field(min_length=2, max_length=64)
    quantity: int = Field(ge=1, le=50)
    selected_options: Optional[Dict[str, str]] = None
    special_instructions: Optional[str] = Field(default="", max_length=200)


class CreateOrderRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    customer_name: str = Field(min_length=2, max_length=100)
    customer_phone: str = Field(min_length=9, max_length=20)
    fulfillment_type: Literal["dine-in-preorder", "takeaway", "delivery"]
    arrival_time: Optional[str] = Field(default="", max_length=64)
    preferred_zone: Optional[str] = Field(default="", max_length=80)
    delivery_neighborhood: Optional[str] = Field(default="", max_length=100)
    delivery_address: Optional[str] = Field(default="", max_length=200)
    payment_method: str = Field(min_length=2, max_length=80)
    order_notes: Optional[str] = Field(default="", max_length=300)
    items: List[OrderItemInput] = Field(min_length=1, max_length=50)


class FapshiInitiateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    order_ref: Optional[str] = Field(default=None, max_length=64)
    customer_name: str = Field(min_length=2, max_length=100)
    customer_phone: str = Field(min_length=9, max_length=20)
    provider: Literal["MTN", "ORANGE"] = "MTN"
    # Either pass items for authoritative calculation, or reference an existing order
    items: Optional[List[OrderItemInput]] = None
    fulfillment_type: Literal["dine-in-preorder", "takeaway", "delivery"] = "dine-in-preorder"
    delivery_neighborhood: Optional[str] = Field(default="", max_length=100)


class CreateReservationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    full_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=9, max_length=20)
    email: Optional[str] = Field(default="", max_length=120)
    date: str = Field(min_length=8, max_length=20)
    time: str = Field(min_length=3, max_length=60)
    guests: int = Field(ge=1, le=50)
    seating_zone: str = Field(min_length=2, max_length=64)
    occasion: str = Field(min_length=2, max_length=80)
    special_requests: Optional[str] = Field(default="", max_length=300)


class UpdateStatusRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Literal["RECEIVED", "PREPARING", "READY", "COMPLETED", "CANCELLED", "CONFIRMED"]


# ==================== AUTH DEPENDENCIES ====================

def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")
    return payload


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin privileges required.")
    return user


# ==================== ENDPOINTS ====================

@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "europa-chill-python-gateway"}


@app.post("/auth/login")
def login(body: LoginRequest, request: Request) -> dict:
    client_ip = request.client.host if request.client else "unknown"
    username = sanitize_text(body.username, 64)

    with get_db() as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE username = ? OR email = ?",
            (username, username),
        ).fetchone()

        if not user:
            log_audit("LOGIN_FAILED", username, client_ip, "Unknown user")
            raise HTTPException(status_code=401, detail="Invalid credentials.")

        # Check account lockout
        if user["locked_until"]:
            locked_dt = datetime.fromisoformat(user["locked_until"])
            if datetime.now(timezone.utc) < locked_dt:
                log_audit("LOGIN_LOCKED", username, client_ip, "Attempt during lockout")
                raise HTTPException(status_code=423, detail="Account temporarily locked. Try again later.")

        if not user["is_active"] or not verify_password(body.password, user["password_hash"]):
            attempts = user["failed_attempts"] + 1
            locked_until = None
            if attempts >= 5:
                locked_until = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
            conn.execute(
                "UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?",
                (attempts, locked_until, user["id"]),
            )
            log_audit("LOGIN_FAILED", username, client_ip, f"Attempt {attempts}")
            raise HTTPException(status_code=401, detail="Invalid credentials.")

        # Reset failed attempts on success
        conn.execute(
            "UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?",
            (user["id"],),
        )

    token = create_access_token(user["id"], user["username"], user["role"])
    log_audit("LOGIN_SUCCESS", user["username"], client_ip, f"Role: {user['role']}")
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "username": user["username"],
            "role": user["role"],
        },
    }


@app.get("/auth/me")
def get_me(user: dict = Depends(get_current_user)) -> dict:
    return {"id": user["sub"], "username": user["username"], "role": user["role"]}


@app.post("/orders")
def create_order(body: CreateOrderRequest, request: Request) -> dict:
    client_ip = request.client.host if request.client else "unknown"
    try:
        phone = normalize_cameroon_phone(body.customer_phone)
        subtotal, delivery_fee, total, verified_items = compute_authoritative_order_total(
            body.items, body.fulfillment_type, body.delivery_neighborhood
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    ref_code = f"EC-ORD-{secrets.token_hex(3).upper()}"
    now = datetime.now(timezone.utc).isoformat()

    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO orders (
                reference_code, customer_name, customer_phone, fulfillment_type,
                arrival_time, preferred_zone, delivery_neighborhood, delivery_address,
                subtotal_fcfa, delivery_fee_fcfa, total_fcfa, payment_method,
                payment_status, order_notes, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, 'RECEIVED', ?)
            """,
            (
                ref_code,
                sanitize_text(body.customer_name, 100),
                phone,
                body.fulfillment_type,
                sanitize_text(body.arrival_time, 64),
                sanitize_text(body.preferred_zone, 80),
                sanitize_text(body.delivery_neighborhood, 100),
                sanitize_text(body.delivery_address, 200),
                subtotal,
                delivery_fee,
                total,
                sanitize_text(body.payment_method, 80),
                sanitize_text(body.order_notes, 300),
                now,
            ),
        )
        order_id = cur.lastrowid
        for vi in verified_items:
            sanitized_opts = {
                sanitize_text(k, 50): sanitize_text(v, 80)
                for k, v in vi["selected_options"].items()
            }
            conn.execute(
                """
                INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, unit_price_fcfa, options_json, instructions)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    order_id,
                    vi["item_id"],
                    vi["item_name"],
                    vi["quantity"],
                    vi["unit_price"],
                    json.dumps(sanitized_opts),
                    sanitize_text(vi["instructions"], 200),
                ),
            )

    log_audit("ORDER_CREATED", phone, client_ip, f"{ref_code} Total: {total} FCFA")
    return {
        "reference_code": ref_code,
        "subtotal_fcfa": subtotal,
        "delivery_fee_fcfa": delivery_fee,
        "total_fcfa": total,
        "status": "RECEIVED",
    }


@app.post("/payments/fapshi/initiate")
async def fapshi_initiate(body: FapshiInitiateRequest, request: Request) -> dict:
    client_ip = request.client.host if request.client else "unknown"
    try:
        phone = normalize_cameroon_phone(body.customer_phone)
        name = sanitize_text(body.customer_name, 100)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    amount_fcfa = 0
    order_ref = ""

    if body.order_ref:
        try:
            order_ref = validate_reference_code(body.order_ref)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        with get_db() as conn:
            order = conn.execute(
                "SELECT total_fcfa, customer_phone FROM orders WHERE reference_code = ?",
                (order_ref,),
            ).fetchone()
        if order:
            amount_fcfa = int(order["total_fcfa"])

    # If not found by order_ref, require authoritative items list
    if amount_fcfa == 0:
        if not body.items:
            raise HTTPException(status_code=400, detail="Valid order_ref or items list is required.")
        try:
            _, _, amount_fcfa, _ = compute_authoritative_order_total(
                body.items, body.fulfillment_type, body.delivery_neighborhood
            )
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        order_ref = order_ref or f"EC-ORD-{secrets.token_hex(3).upper()}"

    try:
        result = await initiate_fapshi_checkout(
            amount_fcfa=amount_fcfa,
            customer_phone=phone,
            customer_name=name,
            order_ref=order_ref,
            provider=body.provider,
        )
        log_audit("PAYMENT_INITIATED", phone, client_ip, f"{order_ref} ({body.provider}) {amount_fcfa} FCFA")
        return {**result, "orderRef": order_ref, "amount": amount_fcfa}
    except Exception:
        log_audit("PAYMENT_ERROR", phone, client_ip, f"Failed for {order_ref}")
        raise HTTPException(status_code=502, detail="Payment gateway temporarily unavailable.")


@app.get("/payments/fapshi/status/{trans_id}")
async def fapshi_status(trans_id: str) -> dict:
    try:
        safe_id = validate_reference_code(trans_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid transaction ID.")
    return await query_fapshi_payment_status(safe_id)


@app.post("/payments/fapshi/webhook")
async def fapshi_webhook(request: Request, x_wh_secret: Optional[str] = Header(default=None)) -> dict:
    if not verify_webhook_secret(x_wh_secret):
        raise HTTPException(status_code=401, detail="Invalid webhook secret.")
    data = await request.json()
    trans_id = validate_reference_code(str(data.get("transId", "")))
    new_status = sanitize_text(str(data.get("status", "")), 32)
    now = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        row = conn.execute("SELECT order_ref FROM payments WHERE trans_id = ?", (trans_id,)).fetchone()
        if row:
            conn.execute(
                "UPDATE payments SET status = ?, updated_at = ? WHERE trans_id = ?",
                (new_status, now, trans_id),
            )
            if new_status == "SUCCESSFUL":
                conn.execute(
                    "UPDATE orders SET payment_status = 'PAID' WHERE reference_code = ?",
                    (row["order_ref"],),
                )
    return {"received": True}


@app.post("/reservations")
def create_reservation(body: CreateReservationRequest, request: Request) -> dict:
    client_ip = request.client.host if request.client else "unknown"
    try:
        phone = normalize_cameroon_phone(body.phone)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    booking_code = f"EC-RES-{secrets.token_hex(3).upper()}"
    now = datetime.now(timezone.utc).isoformat()

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO reservations (
                booking_code, full_name, phone, email, date, time, guests,
                seating_zone, occasion, special_requests, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?)
            """,
            (
                booking_code,
                sanitize_text(body.full_name, 100),
                phone,
                sanitize_text(body.email, 120),
                sanitize_text(body.date, 20),
                sanitize_text(body.time, 60),
                body.guests,
                sanitize_text(body.seating_zone, 64),
                sanitize_text(body.occasion, 80),
                sanitize_text(body.special_requests, 300),
                now,
            ),
        )

    log_audit("RESERVATION_CREATED", phone, client_ip, f"{booking_code} ({body.guests} guests)")
    return {"booking_code": booking_code, "status": "CONFIRMED"}


# ==================== PROTECTED ADMIN ROUTES (RBAC: admin only) ====================

@app.get("/admin/dashboard")
def admin_dashboard(admin: dict = Depends(require_admin)) -> dict:
    with get_db() as conn:
        orders = [
            dict(r)
            for r in conn.execute("SELECT * FROM orders ORDER BY id DESC LIMIT 50").fetchall()
        ]
        reservations = [
            dict(r)
            for r in conn.execute("SELECT * FROM reservations ORDER BY id DESC LIMIT 50").fetchall()
        ]
        payments = [
            dict(r)
            for r in conn.execute("SELECT * FROM payments ORDER BY id DESC LIMIT 50").fetchall()
        ]
        audit_logs = [
            dict(r)
            for r in conn.execute("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50").fetchall()
        ]
        revenue_row = conn.execute(
            "SELECT COALESCE(SUM(total_fcfa), 0) AS total_rev FROM orders WHERE payment_status = 'PAID'"
        ).fetchone()

    return {
        "admin": admin["username"],
        "stats": {
            "total_orders": len(orders),
            "total_reservations": len(reservations),
            "paid_revenue_fcfa": revenue_row["total_rev"] if revenue_row else 0,
        },
        "orders": orders,
        "reservations": reservations,
        "payments": payments,
        "audit_logs": audit_logs,
    }


@app.patch("/admin/orders/{reference_code}")
def admin_update_order(
    reference_code: str,
    body: UpdateStatusRequest,
    request: Request,
    admin: dict = Depends(require_admin),
) -> dict:
    safe_ref = validate_reference_code(reference_code)
    client_ip = request.client.host if request.client else "unknown"
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE orders SET status = ? WHERE reference_code = ?",
            (body.status, safe_ref),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Order not found.")
    log_audit("ADMIN_ORDER_UPDATE", admin["username"], client_ip, f"{safe_ref} -> {body.status}")
    return {"reference_code": safe_ref, "status": body.status}


@app.patch("/admin/reservations/{booking_code}")
def admin_update_reservation(
    booking_code: str,
    body: UpdateStatusRequest,
    request: Request,
    admin: dict = Depends(require_admin),
) -> dict:
    safe_code = validate_reference_code(booking_code)
    client_ip = request.client.host if request.client else "unknown"
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE reservations SET status = ? WHERE booking_code = ?",
            (body.status, safe_code),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Reservation not found.")
    log_audit("ADMIN_RES_UPDATE", admin["username"], client_ip, f"{safe_code} -> {body.status}")
    return {"booking_code": safe_code, "status": body.status}
