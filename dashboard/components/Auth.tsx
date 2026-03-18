"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null)
    );
    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    setMessage(error ? error.message : "Check your email to confirm.");
  };

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    setMessage(error ? error.message : "Signed in.");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setMessage(null);
  };

  if (user) {
    return (
      <span style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span className="muted">{user.email}</span>
        <button type="button" className="btn" onClick={signOut} style={{ padding: "0.4rem 0.8rem", fontSize: "0.875rem" }}>
          Sign out
        </button>
      </span>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <form onSubmit={signIn} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input
          type="email"
          className="input"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "140px", padding: "0.4rem 0.6rem" }}
        />
        <input
          type="password"
          className="input"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "120px", padding: "0.4rem 0.6rem" }}
        />
        <button type="submit" className="btn" disabled={loading} style={{ padding: "0.4rem 0.8rem", fontSize: "0.875rem" }}>
          Sign in
        </button>
        <button type="button" className="btn" onClick={() => signUp({ preventDefault: () => {} } as React.FormEvent)} disabled={loading} style={{ padding: "0.4rem 0.8rem", fontSize: "0.875rem", background: "var(--border)" }}>
          Sign up
        </button>
      </form>
      {message && <span className="muted" style={{ fontSize: "0.8rem" }}>{message}</span>}
    </div>
  );
}
