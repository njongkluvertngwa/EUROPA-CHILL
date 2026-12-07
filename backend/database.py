import os
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Iterator

from backend.config import DB_PATH
from backend.security import hash_password


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(DB_PATH, timeout=15.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('admin', 'staff', 'customer')),
                is_active INTEGER NOT NULL DEFAULT 1,
                failed_attempts INTEGER NOT NULL DEFAULT 0,
                locked_until TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                reference_code TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                fulfillment_type TEXT NOT NULL,
                arrival_time TEXT,
                preferred_zone TEXT,
                delivery_neighborhood TEXT,
                delivery_address TEXT,
                subtotal_fcfa INTEGER NOT NULL,
                delivery_fee_fcfa INTEGER NOT NULL DEFAULT 0,
                total_fcfa INTEGER NOT NULL,
                payment_method TEXT NOT NULL,
                payment_status TEXT NOT NULL DEFAULT 'PENDING',
                gateway_trans_id TEXT,
                order_notes TEXT,
                status TEXT NOT NULL DEFAULT 'RECEIVED',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                menu_item_id TEXT NOT NULL,
                item_name TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                unit_price_fcfa INTEGER NOT NULL,
                options_json TEXT,
                instructions TEXT,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS reservations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                booking_code TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                email TEXT,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                guests INTEGER NOT NULL,
                seating_zone TEXT NOT NULL,
                occasion TEXT NOT NULL,
                special_requests TEXT,
                status TEXT NOT NULL DEFAULT 'CONFIRMED',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                trans_id TEXT UNIQUE NOT NULL,
                order_ref TEXT NOT NULL,
                amount_fcfa INTEGER NOT NULL,
                provider TEXT NOT NULL,
                phone TEXT,
                status TEXT NOT NULL DEFAULT 'CREATED',
                financial_trans_id TEXT,
                is_simulation INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                actor TEXT NOT NULL,
                ip_address TEXT,
                details TEXT,
                created_at TEXT NOT NULL
            );
            """
        )

        # Migrate databases created by the previous payment integration.
        order_columns = {
            row["name"]
            for row in conn.execute("PRAGMA table_info(orders)").fetchall()
        }
        if "gateway_trans_id" not in order_columns:
            conn.execute("ALTER TABLE orders ADD COLUMN gateway_trans_id TEXT")
            order_columns.add("gateway_trans_id")

        # Seed initial admin only if no admin exists
        existing_admin = conn.execute(
            "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
        ).fetchone()
        if not existing_admin:
            admin_user = os.getenv("ADMIN_USERNAME", "europa_admin")
            admin_email = os.getenv("ADMIN_EMAIL", "admin@europachill.com")
            admin_pass = os.getenv("ADMIN_INITIAL_PASSWORD", "")
            generated = False
            if not admin_pass or len(admin_pass) < 12:
                admin_pass = secrets.token_urlsafe(16)
                generated = True

            now = datetime.now(timezone.utc).isoformat()
            conn.execute(
                """
                INSERT INTO users (username, email, password_hash, role, is_active, created_at)
                VALUES (?, ?, ?, 'admin', 1, ?)
                """,
                (admin_user, admin_email, hash_password(admin_pass), now),
            )
            if generated:
                # Write one-time setup file locally (gitignored) instead of printing to logs
                setup_note = os.path.join(os.path.dirname(DB_PATH), "ADMIN_BOOTSTRAP.txt")
                with open(setup_note, "w", encoding="utf-8") as f:
                    f.write(
                        f"Initial Admin Created ({now})\n"
                        f"Username: {admin_user}\n"
                        f"Password: {admin_pass}\n"
                        "Delete this file after rotating your password.\n"
                    )


def log_audit(event_type: str, actor: str, ip_address: str, details: str = "") -> None:
    now = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO audit_logs (event_type, actor, ip_address, details, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (event_type[:64], actor[:64], ip_address[:64], details[:500], now),
        )
