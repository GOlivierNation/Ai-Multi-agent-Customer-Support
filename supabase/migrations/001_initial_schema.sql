-- Enable vector extension for pgvector
create extension if not exists vector;

-- Documents table for RAG
create table documents (
  id uuid primary key default gen_random_uuid(),
  content text,
  embedding vector(1536)
);

-- Tickets (linked to users via Supabase Auth)
create table tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  subject text,
  status text default 'open',
  created_at timestamp with time zone default now()
);

-- Payment logs for MoMo and revenue metrics
create table payment_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  amount decimal(12,2) default 0,
  status text default 'pending',
  reference text,
  raw_payload jsonb,
  created_at timestamp with time zone default now()
);

-- RPC for similarity search
create or replace function match_documents(
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  content text,
  similarity float
)
language sql
as $$
  select id, content,
  1 - (embedding <=> query_embedding) as similarity
  from documents
  where 1 - (embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;

-- RLS (optional: enable and add policies per table)
alter table documents enable row level security;
alter table tickets enable row level security;
alter table payment_logs enable row level security;

-- documents: no policy = only service_role (backend) can access
-- payment_logs: no policy = only service_role can access
-- tickets: users can only access their own rows
create policy "Users can read own tickets" on tickets for select using (auth.uid() = user_id);
create policy "Users can insert own tickets" on tickets for insert with check (auth.uid() = user_id);
create policy "Users can update own tickets" on tickets for update using (auth.uid() = user_id);
