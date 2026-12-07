import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function resolvePythonExecutable(): string {
  const cwd = process.cwd();
  const winVenv = path.join(cwd, "backend", ".venv", "Scripts", "python.exe");
  if (fs.existsSync(winVenv)) return winVenv;

  const unixVenv = path.join(cwd, "backend", ".venv", "bin", "python");
  if (fs.existsSync(unixVenv)) return unixVenv;

  return process.platform === "win32" ? "python" : "python3";
}

function invokePythonBridge(
  apiPath: string,
  method: string,
  headersObj: Record<string, string>,
  body?: string
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const pythonExe = resolvePythonExecutable();
    const bridgeScript = path.join(process.cwd(), "backend", "cli_bridge.py");

    const child = spawn(pythonExe, [bridgeScript], {
      cwd: process.cwd(),
      env: process.env,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (err) => {
      reject(err);
    });

    child.on("close", (code) => {
      if (code !== 0 && !stdout.trim()) {
        reject(new Error(`Python bridge exited with code ${code}: ${stderr}`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        resolve(
          new Response(parsed.body || "{}", {
            status: parsed.status_code || 500,
            headers: {
              "Content-Type": parsed.content_type || "application/json",
            },
          })
        );
      } catch (e) {
        reject(new Error(`Invalid JSON from Python bridge: ${e}`));
      }
    });

    const payload = JSON.stringify({
      method,
      path: apiPath,
      headers: headersObj,
      body: body ?? null,
    });
    child.stdin.write(payload);
    child.stdin.end();
  });
}

export async function proxyToPythonBackend(
  apiPath: string,
  init: RequestInit = {}
): Promise<Response> {
  const baseUrl = process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8000";
  const internalSecret = process.env.BACKEND_INTERNAL_SECRET || "";

  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (internalSecret) {
    headers.set("X-Internal-Secret", internalSecret);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${baseUrl}${apiPath}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return res;
  } catch {
    // Fallback: invoke Python FastAPI directly via ASGI subprocess bridge
    const headersObj: Record<string, string> = {};
    headers.forEach((v, k) => {
      headersObj[k] = v;
    });
    const bodyStr = typeof init.body === "string" ? init.body : undefined;
    return invokePythonBridge(apiPath, init.method || "GET", headersObj, bodyStr);
  }
}
