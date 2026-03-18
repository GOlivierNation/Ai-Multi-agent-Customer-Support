const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function authHeaders(accessToken: string | null | undefined): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  if (accessToken) (h as Record<string, string>)["Authorization"] = `Bearer ${accessToken}`;
  return h;
}

export async function chat(message: string, token?: string | null): Promise<{ reply: string }> {
  const res = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getTickets(token?: string | null): Promise<any[]> {
  const res = await fetch(`${API_URL}/tickets`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createTicket(subject: string, token?: string | null): Promise<any> {
  const res = await fetch(`${API_URL}/tickets`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ subject }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getAdminTickets(token?: string | null): Promise<any[]> {
  const res = await fetch(`${API_URL}/admin/tickets`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getAdminRevenue(token?: string | null): Promise<{ total_revenue: number; transactions: number }> {
  const res = await fetch(`${API_URL}/admin/revenue`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getAdminPayments(token?: string | null): Promise<any[]> {
  const res = await fetch(`${API_URL}/admin/payments`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getAdminActivity(token?: string | null): Promise<{ recent_tickets: any[] }> {
  const res = await fetch(`${API_URL}/admin/activity`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
