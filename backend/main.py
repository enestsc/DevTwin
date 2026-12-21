import logging
import threading
from datetime import datetime

import uvicorn
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from config import Settings
from database import ChatHistory, create_session_factory
from rag import LANGUAGES, create_default_chain

logger = logging.getLogger("devtwin")


class ChatRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    message: str = Field(min_length=1, max_length=2000)
    language: str = Field(default="en", pattern=f"^({'|'.join(LANGUAGES)})$")


class ChatResponse(BaseModel):
    answer: str


class HistoryEntry(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_query: str
    bot_response: str
    timestamp: datetime


def create_app(settings: Settings | None = None, chain_factory=create_default_chain) -> FastAPI:
    settings = settings or Settings()
    session_factory = create_session_factory(settings.database_url)
    app = FastAPI(title="DevTwin API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    lock = threading.Lock()
    cache: dict = {}

    def get_chain():
        # Built on first use: loading the embedding model takes a while.
        with lock:
            if "chain" not in cache:
                if not settings.groq_api_key:
                    raise HTTPException(503, "GROQ_API_KEY is not set on the server.")
                try:
                    cache["chain"] = chain_factory(settings)
                except Exception:
                    logger.exception("Could not initialise the assistant")
                    raise HTTPException(503, "The assistant could not be initialised.")
        return cache["chain"]

    def get_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    @app.get("/health")
    def health():
        return {"status": "ok", "llm_configured": bool(settings.groq_api_key)}

    @app.post("/chat", response_model=ChatResponse)
    def chat(request: ChatRequest, db: Session = Depends(get_db)):
        chain = get_chain()
        try:
            answer = chain.invoke({"question": request.message, "language": request.language})
        except Exception:
            # The cause goes to the server log only; it may contain sensitive detail.
            logger.exception("Chat request failed")
            raise HTTPException(502, "The assistant failed to answer. Please try again.")

        db.add(ChatHistory(user_query=request.message, bot_response=answer))
        db.commit()
        return ChatResponse(answer=answer)

    @app.get("/history", response_model=list[HistoryEntry])
    def history(limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db)):
        # Newest first.
        return (
            db.query(ChatHistory)
            .order_by(ChatHistory.timestamp.desc(), ChatHistory.id.desc())
            .limit(limit)
            .all()
        )

    return app


app = create_app()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
