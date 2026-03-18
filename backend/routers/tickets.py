from fastapi import APIRouter, Depends
from pydantic import BaseModel
from uuid import UUID

from db import get_supabase
from auth_deps import require_auth

router = APIRouter()


class CreateTicket(BaseModel):
    subject: str


class TicketOut(BaseModel):
    id: UUID
    subject: str
    status: str
    created_at: str


@router.get("", response_model=list)
async def list_tickets(user_id: str = Depends(require_auth)):
    supabase = get_supabase()
    r = supabase.table("tickets").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()
    return r.data


@router.post("", response_model=dict)
async def create_ticket(body: CreateTicket, user_id: str = Depends(require_auth)):
    supabase = get_supabase()
    r = supabase.table("tickets").insert({
        "subject": body.subject,
        "user_id": user_id,
        "status": "open",
    }).execute()
    return r.data[0] if r.data else {}


@router.get("/{ticket_id}", response_model=dict)
async def get_ticket(ticket_id: UUID, user_id: str = Depends(require_auth)):
    supabase = get_supabase()
    r = supabase.table("tickets").select("*").eq("id", str(ticket_id)).eq("user_id", user_id).single().execute()
    if not r.data:
        from fastapi import HTTPException
        raise HTTPException(404, "Ticket not found")
    return r.data


@router.patch("/{ticket_id}", response_model=dict)
async def update_ticket(ticket_id: UUID, status: str, user_id: str = Depends(require_auth)):
    supabase = get_supabase()
    r = supabase.table("tickets").update({"status": status}).eq("id", str(ticket_id)).eq("user_id", user_id).execute()
    return r.data[0] if r.data else {}
