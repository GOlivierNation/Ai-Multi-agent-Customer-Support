from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from db import get_supabase_admin
from services.embeddings import embed

router = APIRouter()


class IngestBody(BaseModel):
    content: str


@router.post("")
def ingest_document(body: IngestBody):
    emb = embed(body.content)
    supabase = get_supabase_admin()
    r = supabase.table("documents").insert({
        "content": body.content,
        "embedding": emb,
    }).execute()
    return {"id": r.data[0]["id"] if r.data else None, "status": "ingested"}
