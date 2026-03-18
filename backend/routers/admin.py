from fastapi import APIRouter, Depends
from db import get_supabase_admin
from auth_deps import require_auth

router = APIRouter()


@router.get("/tickets")
async def admin_tickets(user_id: str = Depends(require_auth)):
    """All tickets for admin table. In production, restrict to admin role."""
    supabase = get_supabase_admin()
    r = supabase.table("tickets").select("*").order("created_at", desc=True).execute()
    return r.data


@router.get("/revenue")
async def admin_revenue(user_id: str = Depends(require_auth)):
    """Revenue metrics. In production, aggregate from payment_logs."""
    supabase = get_supabase_admin()
    r = supabase.table("payment_logs").select("amount", "status", "created_at").eq("status", "completed").execute()
    total = sum(float(x.get("amount", 0)) for x in (r.data or []))
    return {"total_revenue": total, "transactions": len(r.data or [])}


@router.get("/payments")
async def admin_payments(user_id: str = Depends(require_auth)):
    """Payment logs for admin."""
    supabase = get_supabase_admin()
    r = supabase.table("payment_logs").select("*").order("created_at", desc=True).limit(100).execute()
    return r.data


@router.get("/activity")
async def admin_activity(user_id: str = Depends(require_auth)):
    """User activity summary. In production, from audit/activity table."""
    supabase = get_supabase_admin()
    tickets_r = supabase.table("tickets").select("user_id", "created_at").order("created_at", desc=True).limit(200).execute()
    return {"recent_tickets": tickets_r.data or []}
