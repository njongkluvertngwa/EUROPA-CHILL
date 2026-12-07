"""
Subprocess ASGI bridge so Next.js API routes can invoke the Python FastAPI
payment gateway & security backend directly even when Uvicorn is not running
as a separate daemon.
"""

import json
import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from backend.main import app  # noqa: E402


def main() -> None:
    raw = sys.stdin.read()
    req = json.loads(raw or "{}")
    method = str(req.get("method", "GET")).upper()
    path = str(req.get("path", "/health"))
    headers = req.get("headers") or {}
    body = req.get("body")

    with TestClient(app) as client:
        kwargs = {"headers": headers}
        if body is not None and method in ("POST", "PATCH", "PUT"):
            if isinstance(body, str):
                kwargs["content"] = body
            else:
                kwargs["json"] = body

        resp = client.request(method, path, **kwargs)
        out = {
            "status_code": resp.status_code,
            "body": resp.text,
            "content_type": resp.headers.get("content-type", "application/json"),
        }
        sys.stdout.write(json.dumps(out))


if __name__ == "__main__":
    main()
