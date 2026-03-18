import Link from "next/link";

export default function Home() {
  return (
    <div className="card">
      <h1 className="pageTitle">AI Multi-Agent Customer Support</h1>
      <p className="muted">Chat with the support agent, manage tickets, or open the admin dashboard.</p>
      <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem" }}>
        <Link href="/chat" className="btn">Open Chat</Link>
        <Link href="/tickets" className="btn">Tickets</Link>
        <Link href="/admin" className="btn">Admin</Link>
      </div>
    </div>
  );
}
