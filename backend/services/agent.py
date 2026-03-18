from typing import TypedDict, Annotated, Sequence
from langgraph.graph import StateGraph, END
from langchain_openai import ChatOpenAI
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate
import operator

from services.rag import match_documents
from config import settings

def _get_llm():
    return ChatOpenAI(model="gpt-4o-mini", temperature=0.2, api_key=settings.openai_api_key)

RAG_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a helpful customer support agent. Use the following context to answer. If the context doesn't contain the answer, say so and offer to escalate.

Context:
{context}"""),
    ("placeholder", "{messages}"),
])


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]


def retrieve(state: AgentState) -> dict:
    last = state["messages"][-1]
    if isinstance(last, HumanMessage):
        text = last.content
    else:
        text = str(last)
    docs = match_documents(text)
    context = "\n\n".join(d.get("content", "") for d in docs) or "No relevant documents found."
    return {"context": context}


def call_model(state: dict) -> dict:
    context = state.get("context", "")
    response = _get_llm().invoke(
        RAG_PROMPT.format_messages(context=context, messages=state["messages"])
    )
    return {"messages": [response]}


def build_graph() -> StateGraph:
    graph = StateGraph(AgentState)

    graph.add_node("retrieve", retrieve)
    graph.add_node("generate", call_model)

    graph.set_entry_point("retrieve")
    graph.add_edge("retrieve", "generate")
    graph.add_edge("generate", END)

    return graph.compile()


_agent = None


def get_agent():
    global _agent
    if _agent is None:
        _agent = build_graph()
    return _agent
