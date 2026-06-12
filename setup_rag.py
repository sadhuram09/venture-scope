"""
Run this once to initialize and verify the RAG database.
python setup_rag.py
"""
from rag.ingestor import ingest_memos, get_collection_stats
from rag.retriever import retrieve_similar_deals, format_deals_for_prompt

def main():
    print("\n" + "="*50)
    print("  VentureScope RAG Setup")
    print("="*50)

    print("\n[1] Ingesting sample deal memos...")
    count = ingest_memos(force=True)
    print(f"    Ingested {count} documents")

    stats = get_collection_stats()
    print(f"\n[2] Database stats:")
    print(f"    Documents : {stats['total_documents']}")
    print(f"    Collection: {stats['collection_name']}")
    print(f"    Storage   : {stats['storage_path']}")

    print(f"\n[3] Testing retrieval — query: 'payment processing fintech Series B'")
    deals = retrieve_similar_deals("payment processing fintech Series B developer tools", n_results=3)

    if deals:
        print(f"    Found {len(deals)} comparable deals:")
        for deal in deals:
            meta = deal.get("metadata", {})
            print(f"    — {meta.get('title','?')} | similarity: {deal['similarity']} | decision: {meta.get('decision','?')}")
    else:
        print("    No deals found — check ChromaDB setup")

    print(f"\n[4] Formatted RAG context preview:")
    print("-"*50)
    print(format_deals_for_prompt(deals, max_chars=800))
    print("-"*50)

    print("\n✅ RAG setup complete — ready for Phase 4 runs\n")

if __name__ == "__main__":
    main()