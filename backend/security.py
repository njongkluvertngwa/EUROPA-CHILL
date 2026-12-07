import hashlib
import hmac
import html
import os
import re
from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from backend.config import JWT_ALGORITHM, JWT_EXPIRY_MINUTES, JWT_SECRET

# Pre-compiled patterns for XSS / injection defense
_SCRIPT_EVENT_RE = re.compile(r"(?i)(javascript:|data:text/html|vbscript:|on\w+\s*=)")
_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_CAMEROON_PHONE_RE = re.compile(r"^(?:\+?237)?(6[5-9]\d{7})$")
_SAFE_REF_RE = re.compile(r"^[A-Za-z0-9\-_]{4,64}$")


def hash_password(password: str) -> str:
    """
    Hash password using NIST/OWASP-recommended scrypt with a 16-byte CSPRNG salt.
    Format: scrypt$N$r$p$salt_hex$hash_hex
    """
    if not password or len(password) < 8:
        raise ValueError("Password must be at least 8 characters long.")
    salt = os.urandom(16)
    n, r, p = 16384, 8, 1
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=n,
        r=r,
        p=p,
        dklen=64,
    )
    return f"scrypt${n}${r}${p}${salt.hex()}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Constant-time password verification against scrypt hash."""
    try:
        parts = stored_hash.split("$")
        if len(parts) != 6 or parts[0] != "scrypt":
            return False
        n, r, p = int(parts[1]), int(parts[2]), int(parts[3])
        salt = bytes.fromhex(parts[4])
        expected = bytes.fromhex(parts[5])
        derived = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=n,
            r=r,
            p=p,
            dklen=len(expected),
        )
        return hmac.compare_digest(derived, expected)
    except Exception:
        return False


def create_access_token(user_id: int, username: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "username": username,
        "role": role,
        "iss": "europa-chill-api",
        "iat": now,
        "exp": now + timedelta(minutes=JWT_EXPIRY_MINUTES),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            issuer="europa-chill-api",
            options={"require": ["sub", "role", "exp", "iat", "iss"]},
        )
        return payload
    except jwt.PyJWTError:
        return None


def sanitize_text(value: Optional[str], max_len: int = 200) -> str:
    """Strip control characters, dangerous URI/event schemes, and escape HTML."""
    if not value:
        return ""
    cleaned = _CONTROL_CHARS_RE.sub("", value).strip()
    cleaned = _SCRIPT_EVENT_RE.sub("", cleaned)
    cleaned = html.escape(cleaned, quote=True)
    return cleaned[:max_len]


def normalize_cameroon_phone(phone: str) -> str:
    """Validate and normalize a Cameroon mobile number to 9 digits (6XXXXXXXX)."""
    digits_only = re.sub(r"[\s\-\(\)]", "", phone.strip())
    match = _CAMEROON_PHONE_RE.match(digits_only)
    if not match:
        raise ValueError("Invalid Cameroon phone number. Expected 9 digits starting with 65-69.")
    return match.group(1)


def validate_reference_code(ref: str) -> str:
    if not ref or not _SAFE_REF_RE.match(ref):
        raise ValueError("Invalid reference code format.")
    return ref
