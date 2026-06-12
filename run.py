import sys
import json
import argparse
from agents.orchestrator import run_all_agents
from utils.validator import validate_startup_context
from utils.logger import get_logger

logger = get_logger("run")

SECTION_LABELS = {
    "market":     "MARKET ANALYSIS",
    "founder":    "FOUNDER & TEAM",
    "competitor": "COMPETITIVE LANDSCAPE",
    "financial":  "FINANCIAL ANALYSIS",
    "risk":       "RISK ASSESSMENT",
}

VERDICT_COLORS = {
    "PROCEED":              "✅",
    "PROCEED WITH CAUTION": "⚠️ ",
    "DO NOT PROCEED":       "❌",
    "UNKNOWN":              "❓",
}

RECOMMENDATION_COLORS = {
    "STRONG INVEST":     "🟢",
    "INVEST":            "🟡",
    "PASS WITH INTEREST":"🟠",
    "PASS":              "🔴",
    "UNKNOWN":           "⬜",
}

def parse_args():
    parser = argparse.ArgumentParser(description="VentureScope — AI Due Diligence")
    parser.add_argument("name",                             help="Startup name")
    parser.add_argument("--sector",      default="Unknown", help="e.g. Fintech, SaaS, HealthTech")
    parser.add_argument("--stage",       default="Unknown", help="e.g. Seed, Series A, Series B")
    parser.add_argument("--description", default="",        help="Brief description of the startup")
    parser.add_argument("--output",      default="",        help="Save full results to this JSON file")
    return parser.parse_args()

def print_divider(char="=", width=62):
    print(char * width)

def main():
    args = parse_args()

    try:
        context = validate_startup_context({
            "name":        args.name,
            "sector":      args.sector,
            "stage":       args.stage,
            "description": args.description,
        })
    except ValueError as e:
        print(f"\n  ERROR: {e}")
        sys.exit(1)

    print_divider()
    print(f"  VentureScope — AI Due Diligence")
    print(f"  Startup : {context['name']}")
    print(f"  Sector  : {context['sector']}")
    print(f"  Stage   : {context['stage']}")
    if context["description"]:
        print(f"  Desc    : {context['description'][:80]}")
    print_divider()

    output = run_all_agents(context)

    # ── Research agent findings ──────────────────────────────────
    for agent_name, label in SECTION_LABELS.items():
        result = output["results"].get(agent_name, {})
        confidence = result.get("confidence", 0)
        print(f"\n{'='*62}")
        print(f"  {label}  (confidence: {confidence}/10)")
        print(f"{'='*62}\n")
        if result.get("error"):
            print(f"  ERROR: {result['error']}")
        else:
            print(result.get("findings", "No findings returned."))

    # ── Critic findings ──────────────────────────────────────────
    critic = output.get("critic", {})
    verdict = critic.get("verdict", "UNKNOWN")
    verdict_icon = VERDICT_COLORS.get(verdict, "❓")
    print(f"\n{'='*62}")
    print(f"  CRITIC ANALYSIS  {verdict_icon} {verdict}")
    print(f"{'='*62}\n")
    if critic.get("error"):
        print(f"  ERROR: {critic['error']}")
    else:
        print(critic.get("findings", "No critic findings."))

    # ── Reconciler / Final memo ──────────────────────────────────
    rec = output.get("reconciler", {})
    recommendation = rec.get("recommendation", "UNKNOWN")
    score          = rec.get("score", 0)
    rec_icon       = RECOMMENDATION_COLORS.get(recommendation, "⬜")
    print(f"\n{'='*62}")
    print(f"  INVESTMENT MEMO  {rec_icon} {recommendation}  ({score}/10)")
    print(f"{'='*62}\n")
    if rec.get("error"):
        print(f"  ERROR: {rec['error']}")
    else:
        print(rec.get("findings", "No reconciler output."))

    # ── Summary table ────────────────────────────────────────────
    print(f"\n{'='*62}")
    print(f"  SUMMARY")
    print(f"{'='*62}")
    print(f"  {'Agent':<16} {'Status':<8} {'Time':>6}  {'Tokens':>7}  {'Conf':>5}")
    print(f"  {'-'*50}")

    for agent_name in SECTION_LABELS:
        r      = output["results"].get(agent_name, {})
        status = "ERROR" if r.get("error") else "OK"
        t      = f"{r.get('elapsed', 0)}s"
        tok    = str(r.get("tokens_used", 0))
        conf   = f"{r.get('confidence', 0)}/10"
        print(f"  {agent_name:<16} {status:<8} {t:>6}  {tok:>7}  {conf:>5}")

    # Critic row
    c      = output.get("critic", {})
    status = "ERROR" if c.get("error") else "OK"
    print(f"  {'critic':<16} {status:<8} {c.get('elapsed',0)}s  {c.get('tokens_used',0):>7}  {'—':>5}")

    # Reconciler row
    r2     = output.get("reconciler", {})
    status = "ERROR" if r2.get("error") else "OK"
    print(f"  {'reconciler':<16} {status:<8} {r2.get('elapsed',0)}s  {r2.get('tokens_used',0):>7}  {'—':>5}")

    print(f"  {'-'*50}")
    print(f"  {'TOTAL':<16} {'':8} {output['elapsed_seconds']}s  {output['total_tokens']:>7}")
    print(f"{'='*62}")

    verdict_icon = VERDICT_COLORS.get(output.get('critic', {}).get('verdict', 'UNKNOWN'), '❓')
    rec_icon     = RECOMMENDATION_COLORS.get(recommendation, '⬜')
    print(f"\n  Critic verdict  : {verdict_icon}  {output.get('critic', {}).get('verdict', 'UNKNOWN')}")
    print(f"  Recommendation  : {rec_icon}  {recommendation}  ({score}/10)\n")

    if output["failed_agents"]:
        print(f"  ⚠️  Failed agents: {', '.join(output['failed_agents'])}\n")

    # ── Optional JSON output ─────────────────────────────────────
    if args.output:
        try:
            with open(args.output, "w", encoding="utf-8") as f:
                json.dump(output, f, indent=2, default=str)
            print(f"  💾 Results saved to: {args.output}\n")
            logger.info(f"Results saved to {args.output}")
        except Exception as e:
            print(f"  ⚠️  Could not save output: {e}\n")

if __name__ == "__main__":
    main()