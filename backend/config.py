"""Runtime settings, read from environment variables."""
import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
ROOT_DIR = BACKEND_DIR.parent

# Local runs keep a single .env at the repository root. Docker Compose injects
# the same variables directly, so a missing file is fine.
load_dotenv(ROOT_DIR / ".env")


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


def _env(name: str, default: str) -> str:
    """Like os.getenv, but treats an empty value as unset."""
    return os.getenv(name, "").strip() or default


@dataclass(frozen=True)
class Settings:
    groq_api_key: str = field(default_factory=lambda: _env("GROQ_API_KEY", ""))
    groq_model: str = field(default_factory=lambda: _env("GROQ_MODEL", "openai/gpt-oss-120b"))
    embedding_model: str = field(default_factory=lambda: _env("EMBEDDING_MODEL", "all-MiniLM-L6-v2"))
    candidate_name: str = field(default_factory=lambda: _env("CANDIDATE_NAME", "the candidate"))
    retrieval_k: int = field(default_factory=lambda: int(_env("RETRIEVAL_K", "15")))
    cors_origins: list[str] = field(
        default_factory=lambda: _csv(_env("CORS_ORIGINS", "http://localhost:3000"))
    )
    database_url: str = field(
        default_factory=lambda: _env("DATABASE_URL", f"sqlite:///{ROOT_DIR / 'data' / 'chat_history.db'}")
    )
    chroma_dir: str = field(default_factory=lambda: _env("CHROMA_DIR", str(BACKEND_DIR / "chroma_db")))
    data_dir: str = field(default_factory=lambda: _env("DATA_DIR", str(ROOT_DIR / "data")))
    cv_path: str = field(default_factory=lambda: _env("CV_PATH", str(ROOT_DIR / "cv" / "cv.pdf")))
