# AI Multi-Agent Customer Support

Full-stack platform: **FastAPI** backend, **LangGraph** agents, **Supabase** (PostgreSQL + pgvector + Auth), **OpenAI**, **MTN MoMo** callback, **Next.js** dashboard.

## Ready to run

1. **Backend** (from project root):
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\Activate.ps1    # Windows PowerShell
   pip install -r requirements.txt
   copy .env.example .env        # then edit .env: SUPABASE_*, OPENAI_API_KEY, FRONTEND_URL
   uvicorn main:app --reload --port 8000
   ```
   The API will start even without real keys; `/health` works. Chat, tickets, and admin need valid Supabase + OpenAI keys.

2. **Database**: In Supabase Dashboard → SQL Editor, run `supabase/migrations/001_initial_schema.sql`. Enable Email/Password under Authentication → Providers.

3. **Frontend** (from project root):
   ```bash
   cd dashboard
   npm install
   copy .env.local.example .env.local   # set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_API_URL=http://localhost:8000
   npm run dev
   ```
   Open http://localhost:3000. Sign in (or up) so tickets and admin work.

**Optional**: Ingest docs for RAG: `POST http://localhost:8000/ingest` with body `{"content": "Your support text..."}`.

## Structure

- `backend/` — FastAPI app (chat, tickets, admin, ingest, MoMo, auth)
- `dashboard/` — Next.js app (Chat, Tickets, Admin)
- `supabase/migrations/` — SQL schema (documents, tickets, payment_logs, `match_documents` RPC)

## Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
cp .env.example .env     # set SUPABASE_*, OPENAI_API_KEY, FRONTEND_URL
uvicorn main:app --reload --port 8000
```

- **Chat**: `POST /chat` with `{"message": "..."}` — RAG + LangGraph agent.
- **Tickets**: `GET/POST /tickets` (auth required); link to Supabase Auth user.
- **Admin**: `GET /admin/tickets`, `/admin/revenue`, `/admin/payments`, `/admin/activity` (auth required).
- **Ingest**: `POST /ingest` with `{"content": "..."}` — embed and store in `documents`.
- **MoMo**: `POST /momo/callback` — webhook for payment status updates.

## Database (Supabase)

1. Create a Supabase project and run the migration:
   - Supabase Dashboard → SQL Editor → run `supabase/migrations/001_initial_schema.sql`
2. Enable **Email/Password** (or other) auth in Authentication → Providers.
3. Copy project URL and anon key (and service role key for backend) into `backend/.env`.

## Frontend

```bash
cd dashboard
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_SUPABASE_*, NEXT_PUBLIC_API_URL
npm run dev
```

- **/chat** — Support chat (calls backend `/chat`).
- **/tickets** — List and create tickets (requires Supabase login).
- **/admin** — Ticket table, revenue metrics, payment logs, user activity.

Use Supabase Auth (e.g. sign up / sign in in your app) so the dashboard can send the JWT to the backend for tickets and admin.

## Docker

```bash
cd backend
docker build -t support-api .
docker run -p 8000:8000 --env-file .env support-api
```

## Next steps (from spec)

- WhatsApp bot
- Analytics (e.g. Prometheus)
- Retry logic for payments
- Role-based access (e.g. admin-only routes)
