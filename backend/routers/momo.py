from fastapi import APIRouter
from db import get_supabase_admin

router = APIRouter()


@router.post("/callback")
def momo_callback(data: dict):
    """MTN MoMo webhook: persist payment status to payment_logs."""
    supabase = get_supabase_admin()
    amount = float(data.get("amount", 0) or 0)
    status = str(data.get("status", "pending"))
    reference = data.get("financialTransactionId") or data.get("reference") or data.get("externalId")
    supabase.table("payment_logs").insert({
        "amount": amount,
        "status": status,
        "reference": reference,
        "raw_payload": data,
    }).execute()
    return {"status": "received"}
