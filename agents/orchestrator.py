import time
from concurrent.futures import ThreadPoolExecutor, as_completed, TimeoutError
from utils.logger import get_logger
from rag.memo_builder import ensure_db_ready, get_rag_context
from utils.config import GLOBAL_TIMEOUT
from agents.market_agent import run_market_agent
from agents.founder_agent import run_founder_agent
from agents.competitor_agent import run_competitor_agent
from agents.financial_agent import run_financial_agent
from agents.risk_agent import run_risk_agent
from agents.critic_agent import run_critic_agent
from agents.reconciler import run_reconciler

logger = get_logger("orchestrator")

AGENTS = {
    "market":     run_market_agent,
    "founder":    run_founder_agent,
    "competitor": run_competitor_agent,
    "financial":  run_financial_agent,
    "risk":       run_risk_agent,
}

REQUIRED_KEYS = {"agent", "startup", "findings", "sections", "tokens_used", "elapsed", "error"}

def _validate_result(result: dict, agent_name: str) -> dict:
    missing = REQUIRED_KEYS - set(result.keys())
    if missing:
        logger.warning(f"{agent_name} result missing keys: {missing}")
        for key in missing:
            result[key] = None
    return result

def run_all_agents(startup_context: dict, progress_callback=None) -> dict:
    def update(msg: str, pct: int):
        if progress_callback:
            progress_callback(msg, pct)
    name = startup_context["name"]
    # Ensure ChromaDB is ready before any agent fires
    db_stats = ensure_db_ready()
    logger.info(f"RAG ready — {db_stats['total_documents']} comparable deals available")
    logger.info(f"Launching {len(AGENTS)} agents in parallel for: {name}")
    print(f"\n  Launching {len(AGENTS)} research agents in parallel...\n")

    start_time = time.time()
    results    = {}

    with ThreadPoolExecutor(max_workers=5) as executor:
        futures = {
            executor.submit(agent_fn, startup_context): agent_name
            for agent_name, agent_fn in AGENTS.items()
        }

        for future in as_completed(futures):
            agent_name = futures[future]
            try:
                result = future.result(timeout=GLOBAL_TIMEOUT)
                result = _validate_result(result, agent_name)
                results[agent_name] = result
                status     = "ERROR" if result.get("error") else "DONE"
                elapsed    = result.get("elapsed", "?")
                tokens     = result.get("tokens_used", 0)
                confidence = result.get("confidence", 0)
                print(f"  [{agent_name.upper()} AGENT] {status} — {elapsed}s — {tokens} tokens — confidence {confidence}/10")

            except TimeoutError:
                logger.error(f"{agent_name} agent timed out after {GLOBAL_TIMEOUT}s")
                print(f"  [{agent_name.upper()} AGENT] TIMEOUT")
                results[agent_name] = {
                    "agent": agent_name, "startup": name,
                    "findings": None, "sections": {},
                    "confidence": 0, "model": None,
                    "tokens_used": 0, "elapsed": GLOBAL_TIMEOUT,
                    "error": "Agent timed out"
                }
            except Exception as e:
                logger.error(f"{agent_name} agent crashed: {e}")
                results[agent_name] = {
                    "agent": agent_name, "startup": name,
                    "findings": None, "sections": {},
                    "confidence": 0, "model": None,
                    "tokens_used": 0, "elapsed": 0,
                    "error": str(e)
                }

    research_elapsed = round(time.time() - start_time, 2)
    research_tokens  = sum(r.get("tokens_used", 0) for r in results.values())
    failed_agents    = [n for n, r in results.items() if r.get("error")]

    logger.info(f"Research complete. {research_elapsed}s, {research_tokens} tokens, {len(failed_agents)} failures")
    print(f"\n  Research phase complete in {research_elapsed}s\n")
    update("Research complete — running critic...", 60)

    # ── Critic agent (runs after all 5, uses their output) ──────
    print(f"  Running critic agent...\n")
    critic_result = run_critic_agent(startup_context, results)
    critic_status = "ERROR" if critic_result.get("error") else "DONE"
    print(f"  [CRITIC AGENT] {critic_status} — {critic_result.get('elapsed')}s — {critic_result.get('tokens_used')} tokens — Verdict: {critic_result.get('verdict')}\n")
    update("Critic complete — reconciling findings...", 80)
    # ── Reconciler (runs after critic) ──────────────────────────
    print(f"  Running reconciler...\n")
    rag_context       = get_rag_context(startup_context, results)
    reconciler_result = run_reconciler(startup_context, results, critic_result, rag_context)
    rec_status = "ERROR" if reconciler_result.get("error") else "DONE"
    print(f"  [RECONCILER] {rec_status} — {reconciler_result.get('elapsed')}s — {reconciler_result.get('tokens_used')} tokens — {reconciler_result.get('recommendation')} ({reconciler_result.get('score')}/10)\n")
    update("Reconciliation complete", 95)
    total_elapsed = round(time.time() - start_time, 2)
    total_tokens  = (
        research_tokens
        + critic_result.get("tokens_used", 0)
        + reconciler_result.get("tokens_used", 0)
    )

    return {
        "startup":          name,
        "startup_context":  startup_context,
        "results":          results,
        "critic":           critic_result,
        "reconciler":       reconciler_result,
        "elapsed_seconds":  total_elapsed,
        "total_tokens":     total_tokens,
        "failed_agents":    failed_agents,
    }