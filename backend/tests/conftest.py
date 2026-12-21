import os
import tempfile

# main.py creates an app at import time; keep it away from real project data.
os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/import.db"
