import os
import secrets
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

# Load backend/.env first, then fallback to root .env.local
load_dotenv(BASE_DIR / ".env")
load_dotenv(ROOT_DIR / ".env.local")

ENV = os.getenv("ENV", "development").lower()
DEBUG = os.getenv("DEBUG", "false").lower() == "true"

# Fail closed in production if critical secrets are missing
_jwt_secret = os.getenv("JWT_SECRET", "")
if not _jwt_secret or len(_jwt_secret) < 32:
    if ENV == "production":
        raise RuntimeError("CRITICAL: JWT_SECRET must be set and >= 32 characters in production.")
    # Ephemeral secret for local dev only (invalidates on restart)
    _jwt_secret = secrets.token_hex(32)

JWT_SECRET = _jwt_secret
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_MINUTES = int(os.getenv("JWT_EXPIRY_MINUTES", "480"))  # 8 hours

BACKEND_INTERNAL_SECRET = os.getenv("BACKEND_INTERNAL_SECRET", "")
if not BACKEND_INTERNAL_SECRET and ENV == "production":
    raise RuntimeError("CRITICAL: BACKEND_INTERNAL_SECRET must be set in production.")

# Sandbox-only Mobile Money gateway. No external provider credentials are used.
SANDBOX_PAYMENT_GATEWAY = os.getenv("SANDBOX_PAYMENT_GATEWAY", "true").lower() == "true"

# Database path (stored outside webroot)
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = str(DATA_DIR / "europa_chill.db")

# Allowed frontend origin
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if o.strip()
]
