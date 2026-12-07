"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Authentication failed.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-obsidian-950 text-ivory flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-obsidian-900 border border-white/10 p-8 shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-ice-400 hover:text-ivory mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Europa Chill</span>
        </Link>

        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full bg-emeraldSage-500/15 border border-emeraldSage-400/30 text-[10px] font-bold text-emeraldSage-400 uppercase tracking-widest flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            <span>Protected Admin Portal</span>
          </span>
        </div>

        <h1 className="font-serif text-2xl font-bold text-ivory mb-1">Staff Sign In</h1>
        <p className="text-xs text-ice-400 mb-6 font-light">
          Authorized Europa Chill management only. All attempts are audited.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
              Username or Email
            </label>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-ice-300 uppercase mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-xl bg-obsidian-850 border border-white/10 text-xs text-ivory focus:outline-none focus:border-white/30"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-ivory font-semibold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-champagne-300" />
                <span>Sign In Securely</span>
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
