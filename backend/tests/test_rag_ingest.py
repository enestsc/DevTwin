from langchain_core.documents import Document
from langchain_core.embeddings import DeterministicFakeEmbedding
from langchain_core.language_models import FakeListChatModel
from langchain_core.runnables import RunnableLambda

from config import Settings
from ingest import generate_report, ingest_data, process_github_documents
from rag import LANGUAGES, build_chain

REPO = {
    "name": "demo",
    "url": "https://example.com/demo",
    "description": "A demo repo",
    "language": "Python",
    "readme": "# Demo\nUses FastAPI.",
}


def test_chain_puts_context_name_and_language_into_the_prompt():
    seen = []
    llm = FakeListChatModel(responses=["ok"])
    spy = RunnableLambda(lambda prompt: seen.append(prompt.to_string()) or llm.invoke(prompt))
    retriever = RunnableLambda(lambda q: [Document(page_content=f"context for {q}")])

    chain = build_chain(spy, retriever, "Alex Doe")

    for code, name in LANGUAGES.items():
        assert chain.invoke({"question": "skills?", "language": code}) == "ok"
        assert f"Answer strictly in {name}." in seen[-1]
    assert "Alex Doe" in seen[-1] and "context for skills?" in seen[-1]


def test_github_documents_cover_readme_and_description():
    docs = process_github_documents([REPO, {**REPO, "readme": "", "description": ""}])
    assert [d.page_content for d in docs] == [REPO["readme"], "Description of demo: A demo repo"]
    assert docs[0].metadata["repo_name"] == "demo"


def test_report_lists_repositories(tmp_path):
    generate_report([REPO], str(tmp_path))
    report = (tmp_path / "ingestion_report.md").read_text(encoding="utf-8")
    assert "**Repositories**: 1" in report and "[demo](https://example.com/demo)" in report


def test_ingest_rebuilds_without_duplicates_and_keeps_index_when_empty(tmp_path, monkeypatch):
    from langchain_chroma import Chroma

    monkeypatch.setattr("ingest.fetch_github_data", lambda _: [REPO])
    settings = Settings(
        chroma_dir=str(tmp_path / "chroma"),
        data_dir=str(tmp_path / "data"),
        cv_path=str(tmp_path / "missing.pdf"),
    )
    embeddings = DeterministicFakeEmbedding(size=16)

    def stored():
        store = Chroma(persist_directory=settings.chroma_dir, embedding_function=embeddings)
        return len(store.get()["ids"])

    assert ingest_data(settings, embeddings) == 2
    assert ingest_data(settings, embeddings) == 2
    assert stored() == 2

    monkeypatch.setattr("ingest.fetch_github_data", lambda _: [])
    assert ingest_data(settings, embeddings) == 0
    assert stored() == 2


def test_github_failure_keeps_the_index_but_still_indexes_a_first_run(tmp_path, monkeypatch):
    def rate_limited(_):
        raise RuntimeError("rate limit")

    settings = Settings(
        chroma_dir=str(tmp_path / "chroma"),
        data_dir=str(tmp_path / "data"),
        cv_path=str(tmp_path / "cv.pdf"),
    )
    (tmp_path / "cv.pdf").touch()
    monkeypatch.setattr(
        "langchain_community.document_loaders.PyPDFLoader.load",
        lambda self: [Document(page_content="CV text")],
    )
    monkeypatch.setattr("ingest.fetch_github_data", rate_limited)
    embeddings = DeterministicFakeEmbedding(size=16)

    assert ingest_data(settings, embeddings) == 1  # nothing yet: index the CV
    assert ingest_data(settings, embeddings) == 0  # index exists: leave it alone
