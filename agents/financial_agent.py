import time
from utils.groq_client import get_groq_client
from utils.logger import get_logger
from utils.parser import parse_sections, extract_confidence_score
from utils.rate_limiter import groq_rate_limiter
from utils.config import GROQ_MODEL, AGENT_MAX_TOKENS, TEMPERATURE, AGENT_TIMEOUT, MAX_RETRIES, RETRY_BACKOFF

logger = get_logger("financial_agent")

FINANCIAL_AGENT_PROMPT = """You are a senior venture capital analyst specializing in financial analysis and business models.

Analyze the startup provided and return your findings in EXACTLY this format with these exact section headers.
Do not add preamble, disclaimers, or extra sections.

## BUSINESS MODEL
Primary and secondary revenue streams. How the company makes money, specifically.

## UNIT ECONOMICS
LTV, CAC, payback period. Give realistic ranges, not best-case numbers.

## REVENUE POTENTIAL
5-year revenue trajectory with low/mid/high scenarios. State key assumptions.

## MARGINS
Gross margin and net margin ranges typical for this industry. What to expect here.

## FUNDING REQUIREMENTS
Capital needed to reach profitability. Typical burn rate. Key spending categories.

## FINANCIAL RISKS
Top 3 model assumptions most likely to be wrong. What breaks the business.

## CONFIDENCE SCORE
Score: X/10
Reasoning: One sentence explaining your confidence level in this analysis."""

def run_financial_agent(startup_context: dict) -> dict:
    client  = get_groq_client()
    name    = startup_context["name"]
    sector  = startup_context.get("sector", "Unknown")
    stage   = startup_context.get("stage", "Unknown")
    desc    = startup_context.get("description", "")
    max_tok = AGENT_MAX_TOKENS["financial"]

    user_msg = f"Startup: {name}\nSector: {sector}\nStage: {stage}"
    if desc:
        user_msg += f"\nDescription: {desc}"
    user_msg += "\n\nProvide your financial analysis."

    logger.info(f"Starting financial analysis for: {name}")
    start = time.time()

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            req_id = groq_rate_limiter.wait_if_needed(estimated_tokens=max_tok)

            response = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": FINANCIAL_AGENT_PROMPT},
                    {"role": "user",   "content": user_msg}
                ],
                temperature=TEMPERATURE,
                max_tokens=max_tok,
                timeout=AGENT_TIMEOUT
            )

            findings = response.choices[0].message.content
            elapsed  = round(time.time() - start, 2)
            actual_tokens = response.usage.total_tokens
            groq_rate_limiter.record_actual_tokens(req_id, actual_tokens)

            sections   = parse_sections(findings)
            confidence = extract_confidence_score(sections)

            logger.info(f"Financial agent done in {elapsed}s ({actual_tokens} tokens, confidence: {confidence}/10)")

            return {
                "agent":       "financial",
                "startup":     name,
                "findings":    findings,
                "sections":    sections,
                "confidence":  confidence,
                "model":       response.model,
                "tokens_used": actual_tokens,
                "elapsed":     elapsed,
                "error":       None
            }

        except Exception as e:
            logger.warning(f"Financial agent attempt {attempt} failed: {e}")
            if attempt < MAX_RETRIES:
                time.sleep(RETRY_BACKOFF)
            else:
                elapsed = round(time.time() - start, 2)
                logger.error(f"Financial agent failed after {MAX_RETRIES} attempts")
                return {
                    "agent":       "financial",
                    "startup":     name,
                    "findings":    None,
                    "sections":    {},
                    "confidence":  0,
                    "model":       None,
                    "tokens_used": 0,
                    "elapsed":     elapsed,
                    "error":       str(e)
                }