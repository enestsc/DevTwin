# DevTwin: AI Portfolio Assistant

**English** · [Türkçe](README.tr.md)

[![CI](https://github.com/enestsc/DevTwin/actions/workflows/ci.yml/badge.svg)](https://github.com/enestsc/DevTwin/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![DevTwin on desktop and mobile](docs/images/hero.png)

DevTwin lets a recruiter ask questions about you. It indexes your CV (PDF) and your public GitHub repositories, then answers with a retrieval-augmented (RAG) pipeline that only cites what it finds there.

## Features

- **Grounded answers**: retrieval over your CV and repository READMEs. The model is told to say when there is no evidence.
- **Five languages**: English, Türkçe, Deutsch, Español and Français, for both the interface and the answers. The browser language is picked by default.
- **Light and dark themes**, a mobile layout and a history of recent questions.
- **Runs with one command** through Docker Compose.

## Screenshots

**Light and dark**

![Start screen in English and a Turkish chat in dark theme](docs/images/themes.png)

**Every language, on mobile too**

![German, Spanish and French on mobile](docs/images/languages.png)

<sub>All screenshots use made-up sample answers, not a real candidate or real model output.</sub>

## Quick start (Docker)

You need Docker and a free [Groq API key](https://console.groq.com/keys).

```bash
git clone https://github.com/enestsc/DevTwin.git
cd DevTwin
cp .env.example .env
```

Fill in `GROQ_API_KEY`, `GITHUB_USERNAME`, `CANDIDATE_NAME` and (recommended) `GITHUB_TOKEN` in `.env`, save your CV as `cv/cv.pdf`, then run:

```bash
docker compose up --build
```

- App: <http://localhost:3000>
- API docs: <http://localhost:8000/docs>

The first start downloads the embedding model and indexes your data, so the API takes a few minutes to answer. The index is rebuilt on every backend start: `docker compose restart backend` picks up a new CV or new repositories.

## Run without Docker

Needs Python 3.11+ and Node.js 20.9+.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
python ingest.py
uvicorn main:app --port 8000
```

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `GROQ_API_KEY` | (required) | Access to the language model |
| `GITHUB_USERNAME` | (empty) | Whose public repositories to index |
| `GITHUB_TOKEN` | (empty) | Recommended. Without it GitHub allows 60 requests an hour, about one indexing run |
| `GITHUB_INCLUDE_FORKS` | `false` | Also index forked repositories |
| `CANDIDATE_NAME` | `the candidate` | Name used in answers |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | See [Groq models](https://console.groq.com/docs/models) |
| `RETRIEVAL_K` | `15` | Text chunks sent to the model per question |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated origins allowed to call the API |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | API address used by the browser (set at build time) |

## Architecture

```mermaid
flowchart LR
    User((Visitor)) <--> UI[Next.js UI]
    UI <-->|/chat, /history| API[FastAPI]
    API -->|retrieve| Chroma[(ChromaDB)]
    API -->|prompt + context| Groq[Groq LLM]
    API <--> SQLite[(SQLite history)]
    CV[cv.pdf] -.-> Ingest[ingest.py]
    GitHub[GitHub API] -.-> Ingest
    Ingest -.->|embed| Chroma
```

| Path | Contents |
|---|---|
| `backend/main.py` | API endpoints |
| `backend/rag.py` | Prompt and retrieval chain |
| `backend/ingest.py` | CV and GitHub indexing |
| `frontend/app/page.tsx` | Chat screen |
| `frontend/lib/i18n.ts` | Interface translations |

To add a language, add it to `LANGUAGES` in `backend/rag.py` and add a dictionary in `frontend/lib/i18n.ts`.

## Tests

```bash
pip install -r backend/requirements-dev.txt
cd backend && pytest
```

```bash
cd frontend && npm run lint && npm run build
```

The backend tests use fake models, so they need no API key.

## Before you make it public

DevTwin has **no authentication**. It is built to run locally. If you expose it on the internet:

- `/history` returns **every visitor's questions** to every other visitor.
- There is **no rate limit**, so anyone can spend your Groq quota.
- CV text is sent to Groq as context. Remove your phone number, home address and anything else you do not want repeated.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| "The assistant is not configured yet" | `GROQ_API_KEY` is missing. Set it in `.env` and restart the backend. |
| "Something went wrong" | See `docker compose logs backend`. Common causes: invalid key, retired model, rate limit (lower `RETRIEVAL_K`). |
| Answers ignore your CV | Check that the file is `cv/cv.pdf` and restart the backend. Without `GITHUB_TOKEN`, a restart within the hour can hit the rate limit and keep the old index, so set a token. |
| "port is already allocated" | Set `BACKEND_PORT` / `FRONTEND_PORT` in `.env`, and update `NEXT_PUBLIC_API_URL` and `CORS_ORIGINS` to match. |
| Old chat history is missing | It now lives in `data/chat_history.db`. Move your old `backend/chat_history.db` there. |

## License

[MIT](LICENSE)
