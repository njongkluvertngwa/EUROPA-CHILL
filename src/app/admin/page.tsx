"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatFCFA } from "@/utils/helpers";
import { LogOut, RefreshCw, ShieldCheck, ShoppingBag, Calendar, Activity } from "lucide-react";

interface DashboardData {
  admin: string;
  stats: {
    total_orders: number;
    total_reservations: number;
    paid_revenue_fcfa: number;
  };
  orders: Array<{
    reference_code: string;
    customer_name: string;
    customer_phone: string;
    fulfillment_type: string;
    total_fcfa: number;
    payment_status: string;
    status: string;
    created_at: string;
  }>;
  reservations: Array<{
    booking_code: string;
    full_name: string;
    phone: string;
    date: string;
    time: string;
    guests: number;
    seating_zone: string;
    status: string;
  }>;
  audit_logs: Array<{
    id: number;
    event_type: string;
    actor: string;
    ip_address: string;
    details: string;
    created_at: string;
  }>;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.status === 401 || res.status === 403) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        setError("Unable to load dashboard from Python backend.");
        setLoading(false);
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      setError("Network error loading dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const updateOrderStatus = async (ref: string, status: string) => {
    await fetch(`/api/admin/orders/${encodeURIComponent(ref)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadDashboard();
  };

  return (
    <main className="min-h-screen bg-obsidian-950 text-ivory p-6 sm:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emeraldSage-400 uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Europa Chill Admin Console</span>
            </span>
            <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
              Operations & Security Audit
            </h1>
            {data && (
              <p className="text-xs text-ice-400">Signed in as: {data.admin}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadDashboard}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {loading && <p className="text-sm text-ice-400">Loading secured operations data...</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}

        {data && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <span className="text-[11px] text-ice-400 uppercase">Total Orders</span>
                <p className="font-serif text-3xl font-bold text-ivory mt-1">{data.stats.total_orders}</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <span className="text-[11px] text-ice-400 uppercase">Reservations</span>
                <p className="font-serif text-3xl font-bold text-ivory mt-1">{data.stats.total_reservations}</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                <span className="text-[11px] text-ice-400 uppercase">Paid Revenue (Sandbox)</span>
                <p className="font-serif text-3xl font-bold text-emeraldSage-400 mt-1">
                  {formatFCFA(data.stats.paid_revenue_fcfa)}
                </p>
              </div>
            </div>

            <section className="rounded-2xl bg-white/[0.02] border border-white/10 p-6">
              <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-champagne-300" />
                <span>Recent Pre-Orders & Deliveries</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-ice-400 border-b border-white/10">
                    <tr>
                      <th className="py-2 pr-4">Ref</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Mode</th>
                      <th className="py-2 pr-4">Total</th>
                      <th className="py-2 pr-4">Payment</th>
                      <th className="py-2 pr-4">Kitchen Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.orders.map((o) => (
                      <tr key={o.reference_code}>
                        <td className="py-3 pr-4 font-mono text-champagne-400">{o.reference_code}</td>
                        <td className="py-3 pr-4">{o.customer_name} ({o.customer_phone})</td>
                        <td className="py-3 pr-4">{o.fulfillment_type}</td>
                        <td className="py-3 pr-4 font-semibold">{formatFCFA(o.total_fcfa)}</td>
                        <td className="py-3 pr-4">{o.payment_status}</td>
                        <td className="py-3 pr-4">
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.reference_code, e.target.value)}
                            className="bg-obsidian-850 border border-white/15 rounded px-2 py-1 text-xs"
                          >
                            <option value="RECEIVED">RECEIVED</option>
                            <option value="PREPARING">PREPARING</option>
                            <option value="READY">READY</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {data.orders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-4 text-ice-400">No orders recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl bg-white/[0.02] border border-white/10 p-6">
              <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-champagne-300" />
                <span>Table Reservations</span>
              </h2>
              <div className="space-y-2 text-xs">
                {data.reservations.map((r) => (
                  <div key={r.booking_code} className="p-3 rounded-xl bg-obsidian-900 border border-white/5 flex flex-wrap justify-between gap-2">
                    <span className="font-mono text-champagne-400">{r.booking_code}</span>
                    <span>{r.full_name} ({r.phone})</span>
                    <span>{r.date} • {r.time} • {r.guests} guests</span>
                    <span className="text-emeraldSage-400">{r.seating_zone}</span>
                  </div>
                ))}
                {data.reservations.length === 0 && (
                  <p className="text-ice-400">No reservations recorded yet.</p>
                )}
              </div>
            </section>

            <section className="rounded-2xl bg-white/[0.02] border border-white/10 p-6">
              <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emeraldSage-400" />
                <span>Security Audit Log</span>
              </h2>
              <div className="space-y-1.5 text-[11px] font-mono text-ice-300">
                {data.audit_logs.map((log) => (
                  <div key={log.id} className="p-2 rounded bg-obsidian-900/80 border border-white/5 flex flex-wrap gap-3">
                    <span className="text-ice-400">{log.created_at}</span>
                    <span className="text-champagne-400 font-bold">{log.event_type}</span>
                    <span>actor={log.actor}</span>
                    <span>ip={log.ip_address}</span>
                    <span className="text-ice-400">{log.details}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
