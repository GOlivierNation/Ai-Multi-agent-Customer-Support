"use client";

import { useEffect, useState } from "react";
import {
  getAdminTickets,
  getAdminRevenue,
  getAdminPayments,
  getAdminActivity,
} from "@/lib/api";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [revenue, setRevenue] = useState<{ total_revenue: number; transactions: number } | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        const [t, r, p, a] = await Promise.all([
          getAdminTickets(token),
          getAdminRevenue(token),
          getAdminPayments(token),
          getAdminActivity(token),
        ]);
        setTickets(t);
        setRevenue(r);
        setPayments(p);
        setActivity(a?.recent_tickets ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load admin data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="muted">Loading admin…</p>;
  if (error) return <p style={{ color: "#f87171" }}>{error}</p>;

  return (
    <div>
      <h1 className="pageTitle">Admin Dashboard</h1>

      <div className="grid2" style={{ marginBottom: "1.5rem" }}>
        <div className="card">
          <p className="muted">Total revenue</p>
          <p className="metric">{revenue?.total_revenue ?? 0}</p>
          <p className="muted">{revenue?.transactions ?? 0} transactions</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Ticket table</h2>
        <table>
          <thead>
            <tr>
              <th>Subject</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length === 0 ? (
              <tr><td colSpan={3} className="muted">No tickets</td></tr>
            ) : (
              tickets.map((t) => (
                <tr key={t.id}>
                  <td>{t.subject}</td>
                  <td>{t.status}</td>
                  <td>{t.created_at ? new Date(t.created_at).toLocaleString() : "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Payment logs</h2>
        <table>
          <thead>
            <tr>
              <th>Amount</th>
              <th>Status</th>
              <th>Reference</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan={4} className="muted">No payments</td></tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td>{p.amount}</td>
                  <td>{p.status}</td>
                  <td>{p.reference ?? "—"}</td>
                  <td>{p.created_at ? new Date(p.created_at).toLocaleString() : "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>User activity (recent tickets)</h2>
        <table>
          <thead>
            <tr>
              <th>User ID</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {activity.length === 0 ? (
              <tr><td colSpan={2} className="muted">No recent activity</td></tr>
            ) : (
              activity.map((a, i) => (
                <tr key={a.id ?? i}>
                  <td>{a.user_id ? `${String(a.user_id).slice(0, 8)}…` : "—"}</td>
                  <td>{a.created_at ? new Date(a.created_at).toLocaleString() : "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
