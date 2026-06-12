from rag.ingestor import ingest_memos, get_collection_stats
from rag.retriever import retrieve_similar_deals, format_deals_for_prompt
from utils.logger import get_logger

logger = get_logger("memo_builder")

def ensure_db_ready() -> dict:
    """
    Make sure ChromaDB is initialized and seeded.
    Called once at startup.
    """
    stats = get_collection_stats()

    if stats["total_documents"] == 0:
        logger.info("ChromaDB is empty — ingesting sample memos...")
        count = ingest_memos()
        logger.info(f"Seeded ChromaDB with {count} documents")
        stats = get_collection_stats()
    else:
        logger.info(f"ChromaDB ready — {stats['total_documents']} documents loaded")

    return stats


def get_rag_context(startup_context: dict, agent_results: dict) -> str:
    """
    Build RAG context for a startup by retrieving similar past deals.
    Combines startup info + key findings into a search query.
    """
    name   = startup_context.get("name", "")
    sector = startup_context.get("sector", "Unknown")
    desc   = startup_context.get("description", "")

    # Build a rich query from available context
    market_findings = ""
    fin_findings    = ""

    if "market" in agent_results and not agent_results["market"].get("error"):
        sections        = agent_results["market"].get("sections", {})
        market_findings = sections.get("MARKET SIZE", "")[:200]

    if "financial" in agent_results and not agent_results["financial"].get("error"):
        sections     = agent_results["financial"].get("sections", {})
        fin_findings = sections.get("BUSINESS MODEL", "")[:200]

    query  = f"{name} {sector} payment processing fintech startup"
    if desc:
        query += f" {desc}"
    if market_findings:
        query += f" {market_findings}"
    if fin_findings:
        query += f" {fin_findings}"

    logger.info(f"RAG query built for: {name}")

    # Retrieve similar deals
    deals = retrieve_similar_deals(
        query=query,
        n_results=3,
    )

    if not deals:
        logger.warning(f"No comparable deals found for: {name}")
        return "No comparable deals found in deal history."

    top_similarity = deals[0].get("similarity", 0) if deals else 0
    logger.info(f"Top comparable deal similarity: {top_similarity}")

    return format_deals_for_prompt(deals, max_chars=1500)