/**
 * Next.js Server & Client Security Utilities:
 * - XSS input sanitization
 * - Cameroon phone normalization
 * - In-memory sliding-window rate limiter
 * - Authenticated server-to-server proxy to Python FastAPI backend
 */

const SCRIPT_EVENT_RE = /(javascript:|data:text\/html|vbscript:|on\w+\s*=)/gi;
const CONTROL_CHARS_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;
const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "/": "&#x2F;",
};

export function sanitizeInput(value: string | undefined | null, maxLen = 200): string {
  if (!value) return "";
  return value
    .replace(CONTROL_CHARS_RE, "")
    .trim()
    .replace(SCRIPT_EVENT_RE, "")
    .replace(/[&<>"'/]/g, (ch) => HTML_ESCAPE_MAP[ch] || ch)
    .slice(0, maxLen);
}

export function normalizeCameroonPhone(phone: string): string | null {
  const digits = phone.replace(/[\s\-()]/g, "");
  const match = /^(?:\+?237)?(6[5-9]\d{7})$/.exec(digits);
  return match ? match[1] : null;
}

export function isValidRefCode(ref: string): boolean {
  return /^[A-Za-z0-9\-_]{4,64}$/.test(ref);
}

// Sliding-window rate limiter for Next.js API routes
const rateHits = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateHits.get(key) || []).filter((t) => t > cutoff);

  if (timestamps.length >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
    rateHits.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateHits.set(key, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") || "127.0.0.1";
}

export async function proxyToPythonBackend(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const baseUrl = process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8000";
  const internalSecret = process.env.BACKEND_INTERNAL_SECRET || "";

  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (internalSecret) {
    headers.set("X-Internal-Secret", internalSecret);
  }

  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}
