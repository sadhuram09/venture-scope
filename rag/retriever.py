from rag.chroma_client import get_collection
from utils.logger import get_logger

logger = get_logger("retriever")

def retrieve_similar_deals(
    query: str,
    n_results: int = 3,
    sector_filter: str = None
) -> list[dict]:
    """
    Find past deal memos most similar to the query.
    Returns list of dicts with content, metadata, and similarity score.
    """
    collection = get_collection()

    if collection.count() == 0:
        logger.warning("ChromaDB collection is empty — run setup_rag.py first")
        return []

    try:
        results = collection.query(
            query_texts=[query],
            n_results=min(n_results, collection.count()),
            include=["documents", "metadatas", "distances"]
        )

        deals = []
        for i in range(len(results["ids"][0])):
            distance   = results["distances"][0][i]
            similarity = round(1 - distance, 3)
            deals.append({
                "id":         results["ids"][0][i],
                "content":    results["documents"][0][i],
                "metadata":   results["metadatas"][0][i],
                "similarity": similarity,
            })

        logger.info(f"Retrieved {len(deals)} similar deals for query")
        return deals

    except Exception as e:
        logger.error(f"Retrieval failed: {e}")
        return []

def format_deals_for_prompt(deals: list[dict], max_chars: int = 1500) -> str:
    """
    Format retrieved deals into a compact string for injection into agent prompts.
    Respects token budget via max_chars.
    """
    if not deals:
        return "No comparable deals found in the database."

    output   = "COMPARABLE DEALS FROM DEAL HISTORY:\n"
    output  += "=" * 40 + "\n"
    chars_used = len(output)

    for i, deal in enumerate(deals, 1):
        meta      = deal.get("metadata", {})
        title     = meta.get("title", "Unknown Deal")
        sector    = meta.get("sector", "Unknown")
        decision  = meta.get("decision", "Unknown")
        score     = meta.get("score", "?")
        sim       = deal.get("similarity", 0)

        # Extract just the key sections to save tokens
        content   = deal.get("content", "")
        summary   = _extract_key_lines(content)

        entry  = f"\n[{i}] {title}\n"
        entry += f"    Sector: {sector} | Decision: {decision} | Score: {score}/10 | Similarity: {sim}\n"
        entry += f"    {summary}\n"

        if chars_used + len(entry) > max_chars:
            break

        output    += entry
        chars_used += len(entry)

    return output


def _extract_key_lines(content: str, max_lines: int = 4) -> str:
    """Pull the most informative lines from a memo."""
    key_sections = ["## Investment Thesis", "## Decision", "## Key Risks"]
    lines        = []

    for section in key_sections:
        if section in content:
            idx   = content.index(section)
            chunk = content[idx:idx+300]
            first_lines = [
                l.strip() for l in chunk.split("\n")
                if l.strip() and not l.startswith("#")
            ][:2]
            lines.extend(first_lines)
            if len(lines) >= max_lines:
                break

    return " | ".join(lines[:max_lines]) if lines else content[:200]