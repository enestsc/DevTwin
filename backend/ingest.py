"""Load the CV and public GitHub repositories into the vector store."""
import datetime
import json
import os
from typing import Any, Dict, List

from langchain_core.documents import Document

from config import Settings


def fetch_github_data(data_dir: str) -> List[Dict[str, Any]]:
    """
    Fetches public repositories for GITHUB_USERNAME. Forks are skipped unless
    GITHUB_INCLUDE_FORKS=true, so other people's code is not credited to you.
    """
    token = os.getenv("GITHUB_TOKEN", "").strip()
    username = os.getenv("GITHUB_USERNAME", "").strip()
    include_forks = os.getenv("GITHUB_INCLUDE_FORKS", "").strip().lower() == "true"

    if not username:
        print("Warning: GITHUB_USERNAME is not set. Skipping GitHub ingestion.")
        return []

    from github import Auth, Github, UnknownObjectException

    print(f"Connecting to GitHub as {username}...")
    # A token is optional for public data, but raises the API rate limit.
    # retry=None fails fast instead of sleeping until that limit resets.
    g = Github(auth=Auth.Token(token) if token else None, retry=None)
    user = g.get_user(username)

    repos_data = []
    print("Fetching repositories...")
    
    # Get public repos
    for repo in user.get_repos():
        if repo.private or (repo.fork and not include_forks):
            continue
        print(f"Processing {repo.name}...")
        
        repo_info = {
            "name": repo.name,
            "url": repo.html_url,
            "description": repo.description or "",
            "language": repo.language or "Unknown",
            "readme": ""
        }

        try:
            # Try to get README
            readme = repo.get_readme()
            repo_info["readme"] = readme.decoded_content.decode("utf-8")
        except UnknownObjectException as e:
            print(f"No README found for {repo.name}: {e}")

        repos_data.append(repo_info)

    # Save raw dump
    dump_path = os.path.join(data_dir, "github_raw.json")
    with open(dump_path, "w", encoding="utf-8") as f:
        json.dump(repos_data, f, indent=4, ensure_ascii=False)
    print(f"Saved GitHub raw data to {dump_path}")

    return repos_data

def generate_report(repos_data: List[Dict[str, Any]], data_dir: str):
    """
    Generates a markdown report of the ingested data.
    """
    if not repos_data:
        return

    report_path = os.path.join(data_dir, "ingestion_report.md")
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Calculate stats
    total_repos = len(repos_data)
    languages = {}
    for repo in repos_data:
        lang = repo.get("language", "Unknown")
        languages[lang] = languages.get(lang, 0) + 1
    
    # Sort languages by count
    top_languages = sorted(languages.items(), key=lambda x: x[1], reverse=True)[:3]
    top_langs_str = ", ".join([f"{l} ({c})" for l, c in top_languages])

    md_content = f"""# Ingestion Report - {timestamp}

## Statistics
- **Repositories**: {total_repos}
- **Top languages**: {top_langs_str}

## Projects
"""

    for repo in repos_data:
        desc = repo.get("description", "")
        if not desc and repo.get("readme"):
            desc = repo.get("readme")[:200].replace("\n", " ") + "..."
        
        md_content += f"""
### [{repo['name']}]({repo['url']})
- **Primary language**: {repo['language']}
- **Summary**: {desc}
"""

    with open(report_path, "w", encoding="utf-8") as f:
        f.write(md_content)
    print(f"Generated report at {report_path}")

def process_github_documents(repos_data: List[Dict[str, Any]]) -> List[Document]:
    """
    Converts fetched GitHub data into LangChain Documents.
    """
    documents = []
    for repo in repos_data:
        # Create document from README
        if repo.get("readme"):
            doc = Document(
                page_content=repo["readme"],
                metadata={
                    "source": "github",
                    "repo_name": repo["name"],
                    "repo_url": repo["url"],
                    "language": repo["language"]
                }
            )
            documents.append(doc)
        
        # Create document from description if it exists
        if repo.get("description"):
             doc = Document(
                page_content=f"Description of {repo['name']}: {repo['description']}",
                metadata={
                    "source": "github",
                    "repo_name": repo["name"],
                    "repo_url": repo["url"],
                    "language": repo["language"]
                }
            )
             documents.append(doc)
             
    return documents

def has_index(chroma_dir: str) -> bool:
    if not os.path.isfile(os.path.join(chroma_dir, "chroma.sqlite3")):
        return False
    from langchain_chroma import Chroma

    return bool(Chroma(persist_directory=chroma_dir).get(limit=1)["ids"])


def ingest_data(settings: Settings | None = None, embeddings=None) -> int:
    """Rebuilds the vector store. Returns the number of chunks stored."""
    from langchain_chroma import Chroma
    from langchain_community.document_loaders import PyPDFLoader
    from langchain_text_splitters import RecursiveCharacterTextSplitter

    settings = settings or Settings()
    os.makedirs(settings.data_dir, exist_ok=True)

    # 1. GitHub repositories. A failure here must not block the CV.
    try:
        repos_data = fetch_github_data(settings.data_dir)
    except Exception as e:
        print(f"Warning: GitHub ingestion failed: {e}")
        if has_index(settings.chroma_dir):
            print("Keeping the existing index.")
            return 0
        repos_data = []
    generate_report(repos_data, settings.data_dir)
    documents = process_github_documents(repos_data)

    # 2. CV
    if os.path.isfile(settings.cv_path):
        print("Loading CV...")
        documents += PyPDFLoader(settings.cv_path).load()
    else:
        print(f"Warning: CV not found at {settings.cv_path}")

    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    chunks = splitter.split_documents(documents)
    if not chunks:
        print("Nothing to ingest. The existing index is left unchanged.")
        return 0

    if embeddings is None:
        from langchain_huggingface import HuggingFaceEmbeddings

        embeddings = HuggingFaceEmbeddings(model_name=settings.embedding_model)

    # 3. Rebuild from scratch so repeated runs do not duplicate chunks.
    Chroma(persist_directory=settings.chroma_dir, embedding_function=embeddings).delete_collection()
    print(f"Embedding {len(chunks)} chunks...")
    Chroma.from_documents(documents=chunks, embedding=embeddings, persist_directory=settings.chroma_dir)
    print("Ingestion complete!")
    return len(chunks)


if __name__ == "__main__":
    ingest_data()
