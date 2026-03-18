"use client";

import { useEffect, useState } from "react";
import { getTickets, createTicket } from "@/lib/api";
import { supabase } from "@/lib/supabase";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const data = await getTickets(session?.access_token);
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      await createTicket(subject.trim(), session?.access_token);
      setSubject("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ticket");
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <p className="muted">Loading tickets…</p>;

  return (
    <div>
      <h1 className="pageTitle">Tickets</h1>
      <div className="card">
        <form onSubmit={handleCreate}>
          <input
            className="input"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket subject"
            disabled={creating}
          />
          <button type="submit" className="btn" style={{ marginTop: "0.75rem" }} disabled={creating}>
            {creating ? "Creating…" : "Create ticket"}
          </button>
        </form>
        {error && <p style={{ color: "#f87171", marginTop: "1rem" }}>{error}</p>}
      </div>
      <div className="card">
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
              <tr><td colSpan={3} className="muted">No tickets yet. Create one above (requires login).</td></tr>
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
    </div>
  );
}
