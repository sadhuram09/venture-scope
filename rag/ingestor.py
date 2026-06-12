import os
import hashlib
from rag.chroma_client import get_collection
from utils.logger import get_logger

logger = get_logger("ingestor")

MEMOS_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "sample_memos")

def _doc_id(filepath: str) -> str:
    return hashlib.md5(filepath.encode()).hexdigest()

def _parse_memo(content: str, filename: str) -> dict:
    """Extract metadata from memo markdown."""
    lines    = content.split("\n")
    title    = ""
    sector   = "Unknown"
    stage    = "Unknown"
    decision = "Unknown"
    score    = 0.0

    for line in lines:
        line = line.strip()
        if line.startswith("# Deal Memo:"):
            title = line.replace("# Deal Memo:", "").strip()
        elif line.startswith("**Sector:**"):
            sector = line.replace("**Sector:**", "").strip()
        elif line.startswith("**Stage:**"):
            stage = line.replace("**Stage:**", "").strip()
        elif line.startswith("INVEST") or line.startswith("PASS"):
            decision = line.split("—")[1].strip() if "—" in line else line
        elif line.startswith("Score:"):
            try:
                score = float(line.replace("Score:", "").replace("/10", "").strip())
            except ValueError:
                pass

    return {
        "title":    title or filename,
        "sector":   sector,
        "stage":    stage,
        "decision": decision,
        "score":    str(score),
        "source":   filename,
    }

def ingest_memos(memos_path: str = MEMOS_PATH, force: bool = False) -> int:
    """
    Load all .md files from memos_path into ChromaDB.
    Skips already-ingested documents unless force=True.
    Returns number of documents ingested.
    """
    collection = get_collection()
    ingested   = 0

    if not os.path.exists(memos_path):
        logger.warning(f"Memos path does not exist: {memos_path}")
        return 0

    files = [f for f in os.listdir(memos_path) if f.endswith(".md")]
    if not files:
        logger.warning(f"No .md files found in {memos_path}")
        return 0

    logger.info(f"Found {len(files)} memo files to ingest")

    for filename in files:
        filepath = os.path.join(memos_path, filename)
        doc_id   = _doc_id(filepath)

        # Check if already ingested
        if not force:
            existing = collection.get(ids=[doc_id])
            if existing["ids"]:
                logger.info(f"Skipping (already ingested): {filename}")
                continue

        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()

            metadata = _parse_memo(content, filename)

            collection.upsert(
                ids=[doc_id],
                documents=[content],
                metadatas=[metadata]
            )
            logger.info(f"Ingested: {filename} — {metadata['title']}")
            ingested += 1

        except Exception as e:
            logger.error(f"Failed to ingest {filename}: {e}")

    logger.info(f"Ingestion complete — {ingested} new documents added")
    return ingested


def get_collection_stats() -> dict:
    collection = get_collection()
    count      = collection.count()
    return {
        "total_documents": count,
        "collection_name": "deal_memos",
        "storage_path":    os.path.join("data", "chromadb"),
    }