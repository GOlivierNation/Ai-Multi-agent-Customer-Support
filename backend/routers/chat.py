from fastapi import APIRouter, Depends
from pydantic import BaseModel
from langchain_core.messages import HumanMessage

from auth_deps import get_current_user_id
from services.agent import get_agent

router = APIRouter()


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


@router.post("", response_model=ChatResponse)
async def chat(req: ChatRequest, user_id: str | None = Depends(get_current_user_id)):
    agent = get_agent()
    result = agent.invoke({"messages": [HumanMessage(content=req.message)]})
    last = result["messages"][-1]
    reply = last.content if hasattr(last, "content") else str(last)
    return ChatResponse(reply=reply)
