"use client";

import { useState } from "react";
import { chat } from "@/lib/api";
import { supabase } from "@/lib/supabase";

export default function ChatPage() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    setReply(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await chat(message.trim(), session?.access_token);
      setReply(res.reply);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="pageTitle">Support Chat</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <input
            className="input"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your question..."
            disabled={loading}
          />
          <button type="submit" className="btn" style={{ marginTop: "0.75rem" }} disabled={loading}>
            {loading ? "Sending…" : "Send"}
          </button>
        </form>
        {error && <p style={{ color: "#f87171", marginTop: "1rem" }}>{error}</p>}
        {reply && (
          <div className="card" style={{ marginTop: "1rem", background: "var(--bg)" }}>
            <p className="muted">Agent</p>
            <p style={{ whiteSpace: "pre-wrap" }}>{reply}</p>
          </div>
        )}
      </div>
    </div>
  );
}
