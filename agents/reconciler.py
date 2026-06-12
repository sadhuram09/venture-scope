import time
from utils.groq_client import get_groq_client
from utils.logger import get_logger
from utils.parser import parse_sections
from utils.rate_limiter import groq_rate_limiter
from utils.config import GROQ_MODEL, TEMPERATURE, AGENT_TIMEOUT, MAX_RETRIES, RETRY_BACKOFF

logger = get_logger("reconciler")

RECONCILER_MAX_TOKENS = 1800

RECONCILER_PROMPT = """You are a senior investment analyst synthesizing a due diligence report.

You will receive findings from 5 research agents and a critic's challenge.
Your job is to reconcile all signals into a final investment summary.

Return findings in EXACTLY this format:

## INVESTMENT THESIS
2-3 sentences on why this company could be a great investment.

## KEY STRENGTHS
Top 3 strengths with evidence from the agent findings.

## KEY CONCERNS
Top 3 concerns, incorporating the critic's challenges.

## RESOLVED CONFLICTS
How you resolved any conflicts identified by the critic. Be specific.

## INVESTMENT SCORE
Score: X/10
Breakdown:
- Market opportunity: X/10
- Team & execution: X/10
- Competitive position: X/10
- Financial model: X/10
- Risk profile: X/10
## COMPARABLE DEALS
Reference 1-2 most similar past deals from deal history. What can we learn from them?
## FINAL RECOMMENDATION
STRONG INVEST / INVEST / PASS WITH INTEREST / PASS
One paragraph with the key condition or caveat."""


def _build_reconciler_input(startup_context: dict, agent_results: dict, critic_result: dict, rag_context: str = "") -> str:
    name   = startup_context["name"]
    sector = startup_context.get("sector", "Unknown")
    stage  = startup_context.get("stage", "Unknown")

    msg  = f"Startup: {name} | Sector: {sector} | Stage: {stage}\n\n"
    msg += "AGENT CONFIDENCE SCORES:\n"

    for agent_name, result in agent_results.items():
        confidence = result.get("confidence", 0)
        status     = "FAILED" if result.get("error") else "OK"
        msg += f"  {agent_name.upper()}: {confidence}/10 ({status})\n"

    msg += "\nCRITIC VERDICT: " + critic_result.get("verdict", "UNKNOWN") + "\n\n"

    critic_sections = critic_result.get("sections", {})
    if critic_sections:
        msg += "CRITIC FINDINGS:\n"
        for section, content in critic_sections.items():
            msg += f"\n{section}:\n"
            lines = content.split("\n")[:6]
            for line in lines:
                if line.strip():
                    msg += f"  {line}\n"

    msg += "\n\nKEY AGENT FINDINGS (summarized):\n"
    for agent_name, result in agent_results.items():
        if result.get("error"):
            continue
        sections = result.get("sections", {})
        risks_key   = next((k for k in sections if "RISK" in k.upper()), None)
        summary_key = list(sections.keys())[0] if sections else None
        if summary_key:
            content = sections[summary_key]
            snippet = " ".join(content.split()[:40])
            msg += f"\n[{agent_name.upper()}] {snippet}...\n"
        if risks_key and risks_key != summary_key:
            content = sections[risks_key]
            snippet = " ".join(content.split()[:30])
            msg += f"  Risks: {snippet}...\n"
    if rag_context:
        msg += f"\n\n{rag_context}\n"
        msg += "\nUse the comparable deals above to contextualize your analysis. Reference them specifically where relevant.\n"
    msg += "\n\nProvide your reconciled investment summary."
    return msg


def run_reconciler(startup_context: dict, agent_results: dict, critic_result: dict, rag_context: str = "") -> dict:
    client   = get_groq_client()
    name     = startup_context["name"]
    user_msg = _build_reconciler_input(startup_context, agent_results, critic_result, rag_context)

    logger.info(f"Starting reconciliation for: {name}")
    start = time.time()

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            req_id = groq_rate_limiter.wait_if_needed(estimated_tokens=700)

            response = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": RECONCILER_PROMPT},
                    {"role": "user",   "content": user_msg}
                ],
                temperature=TEMPERATURE,
                max_tokens=RECONCILER_MAX_TOKENS,
                timeout=AGENT_TIMEOUT
            )

            findings = response.choices[0].message.content
            elapsed  = round(time.time() - start, 2)
            actual_tokens = response.usage.total_tokens
            groq_rate_limiter.record_actual_tokens(req_id, actual_tokens)

            sections       = parse_sections(findings)
            recommendation = _extract_recommendation(sections)
            score          = _extract_score(sections)

            logger.info(f"Reconciler done in {elapsed}s ({actual_tokens} tokens) — {recommendation} ({score}/10)")

            return {
                "agent":          "reconciler",
                "startup":        name,
                "findings":       findings,
                "sections":       sections,
                "recommendation": recommendation,
                "score":          score,
                "model":          response.model,
                "tokens_used":    actual_tokens,
                "elapsed":        elapsed,
                "error":          None
            }

        except Exception as e:
            logger.warning(f"Reconciler attempt {attempt} failed: {e}")
            if attempt < MAX_RETRIES:
                time.sleep(RETRY_BACKOFF)
            else:
                elapsed = round(time.time() - start, 2)
                logger.error(f"Reconciler failed after {MAX_RETRIES} attempts")
                return {
                    "agent":          "reconciler",
                    "startup":        name,
                    "findings":       None,
                    "sections":       {},
                    "recommendation": "UNKNOWN",
                    "score":          0,
                    "model":          None,
                    "tokens_used":    0,
                    "elapsed":        elapsed,
                    "error":          str(e)
                }


def _extract_recommendation(sections: dict) -> str:
    raw = sections.get("FINAL RECOMMENDATION", "")
    # Check longer strings FIRST to avoid partial matches
    for keyword in ["STRONG INVEST", "INVEST WITH CAUTION", "PASS WITH INTEREST", "INVEST", "PASS"]:
        if keyword in raw.upper():
            return keyword
    return "UNKNOWN"


def _extract_score(sections: dict) -> float:
    raw = sections.get("INVESTMENT SCORE", "")
    for line in raw.split("\n"):
        if line.strip().startswith("Score:"):
            try:
                score_part = line.split("Score:")[1].strip()
                # Use float() to handle scores like 7.5/10
                score = float(score_part.split("/")[0].strip())
                return round(min(max(score, 1.0), 10.0), 1)
            except (ValueError, IndexError):
                pass
    return 0.0