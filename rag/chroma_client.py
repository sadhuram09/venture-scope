import os
import chromadb
from chromadb.config import Settings
from utils.logger import get_logger

logger = get_logger("chroma_client")

# Local persistent storage path
CHROMA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "chromadb")

_client = None

def get_chroma_client() -> chromadb.PersistentClient:
    global _client
    if _client is None:
        os.makedirs(CHROMA_PATH, exist_ok=True)
        _client = chromadb.PersistentClient(path=CHROMA_PATH)
        logger.info(f"ChromaDB initialized at: {CHROMA_PATH}")
    return _client

def get_collection(name: str = "deal_memos"):
    client = get_chroma_client()
    collection = client.get_or_create_collection(
        name=name,
        metadata={"hnsw:space": "cosine"}
    )
    logger.info(f"Collection '{name}' ready — {collection.count()} documents")
    return collection