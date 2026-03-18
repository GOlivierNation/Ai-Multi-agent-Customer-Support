from db import get_supabase_admin
from services.embeddings import embed


def match_documents(query: str, match_threshold: float = 0.5, match_count: int = 5):
    supabase = get_supabase_admin()
    query_embedding = embed(query)
    result = supabase.rpc(
        "match_documents",
        {
            "query_embedding": query_embedding,
            "match_threshold": match_threshold,
            "match_count": match_count,
        },
    ).execute()
    return result.data or []
