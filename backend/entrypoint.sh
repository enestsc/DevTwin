#!/bin/sh
# Refresh the index, then serve. A failed refresh keeps the previous index.
python ingest.py || echo "Ingestion failed; serving the existing index."
exec uvicorn main:app --host 0.0.0.0 --port 8000
