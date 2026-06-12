import time
from utils.groq_client import get_groq_client
from utils.logger import get_logger
from utils.parser import parse_sections
from utils.rate_limiter import groq_rate_limiter
from utils.config import GROQ_MODEL, TEMPERATURE, AGENT_TIMEOUT, MAX_RETRIES, RETRY_BACKOFF

logger = get_logger("critic_agent")

CRITIC_MAX_TOKENS = 2000

CRITIC_AGENT_PROMPT = """You are a skeptical but fair senior partner at a top-tier VC firm.
Your job is to challenge the investment thesis and stress-test all findings before an IC meeting.

You will receive analysis from 5 research agents. Your job is to:
1. Identify overconfident or unsupported claims
2. Find conflicts between agents (e.g. financial says high margins, risk says cost structure is broken)
3. Flag what a skeptical IC partner would challenge
4. Identify the single most dangerous assumption in the entire analysis

Return findings in EXACTLY this format:

## OVERCONFIDENT CLAIMS
List each claim that lacks sufficient evidence. Format: [Agent] — Claim — Why it's unsupported.

## CROSS-AGENT CONFLICTS
List contradictions between agents. Format: [Agent A] says X, but [Agent B] says Y — Resolution needed.

## IC CHALLENGES
Top 5 questions a skeptical IC partner would ask in the investment committee meeting.

## MOST DANGEROUS ASSUMPTION
The single assumption that, if wrong, would most damage the investment thesis. One paragraph.

## CRITIC VERDICT
PROCEED / PROCEED WITH CAUTION / DO NOT PROCEED
One paragraph justifying the verdict."""

def _build_critic_input(startup_context: dict, agent_results: dict) -> str:
    name   = startup_context["name"]
    sector = startup_context.get("sector", "Unknown")
    stage  = startup_context.get("stage", "Unknown")

    msg = f"Startup: {name} | Sector: {sector} | Stage: {stage}\n\n"
    msg += "=" * 50 + "\n"
    msg += "AGENT FINDINGS SUMMARY\n"
    msg += "=" * 50 + "\n\n"

    for agent_name, result in agent_results.items():
        if result.get("error"):
            msg += f"[{agent_name.upper()} AGENT] — FAILED: {result['error']}\n\n"
            continue

        confidence = result.get("confidence", 0)
        msg += f"[{agent_name.upper()} AGENT] (Confidence: {confidence}/10)\n"

        sections = result.get("sections", {})
        if sections:
            for section_title, content in sections.items():
                if section_title == "CONFIDENCE SCORE":
                    continue
                msg += f"\n  {section_title}:\n"
                # Truncate very long sections to save tokens
                lines = content.split("\n")[:8]
                for line in lines:
                    if line.strip():
                        msg += f"    {line}\n"
        else:
            findings = result.get("findings", "")
            msg += findings[:600] + "...\n" if findings and len(findings) > 600 else (findings or "") + "\n"

        msg += "\n"

    msg += "\nProvide your critical analysis of these findings."
    return msg


def run_critic_agent(startup_context: dict, agent_results: dict) -> dict:
    client   = get_groq_client()
    name     = startup_context["name"]
    user_msg = _build_critic_input(startup_context, agent_results)

    logger.info(f"Starting critic analysis for: {name}")
    start = time.time()

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            req_id = req_id = groq_rate_limiter.wait_if_needed(estimated_tokens=700)

            response = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": CRITIC_AGENT_PROMPT},
                    {"role": "user",   "content": user_msg}
                ],
                temperature=0.4,
                max_tokens=CRITIC_MAX_TOKENS,
                timeout=AGENT_TIMEOUT
            )

            findings = response.choices[0].message.content
            elapsed  = round(time.time() - start, 2)
            actual_tokens = response.usage.total_tokens
            groq_rate_limiter.record_actual_tokens(req_id, actual_tokens)

            sections = parse_sections(findings)
            verdict  = _extract_verdict(sections)

            logger.info(f"Critic agent done in {elapsed}s ({actual_tokens} tokens) — Verdict: {verdict}")

            return {
                "agent":       "critic",
                "startup":     name,
                "findings":    findings,
                "sections":    sections,
                "verdict":     verdict,
                "model":       response.model,
                "tokens_used": actual_tokens,
                "elapsed":     elapsed,
                "error":       None
            }

        except Exception as e:
            logger.warning(f"Critic agent attempt {attempt} failed: {e}")
            if attempt < MAX_RETRIES:
                time.sleep(RETRY_BACKOFF)
            else:
                elapsed = round(time.time() - start, 2)
                logger.error(f"Critic agent failed after {MAX_RETRIES} attempts")
                return {
                    "agent":       "critic",
                    "startup":     name,
                    "findings":    None,
                    "sections":    {},
                    "verdict":     "UNKNOWN",
                    "model":       None,
                    "tokens_used": 0,
                    "elapsed":     elapsed,
                    "error":       str(e)
                }


def _extract_verdict(sections: dict) -> str:
    raw = sections.get("CRITIC VERDICT", "")
    for keyword in ["DO NOT PROCEED", "PROCEED WITH CAUTION", "PROCEED"]:
        if keyword in raw.upper():
            return keyword
    return "UNKNOWN"