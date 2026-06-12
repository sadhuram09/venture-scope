def parse_sections(text: str) -> dict:
    """
    Parse ## SECTION headers into a dict of section -> content.
    Used by all agents to structure their findings.
    """
    if not text:
        return {}

    sections = {}
    current  = None
    lines    = []

    for line in text.split("\n"):
        if line.startswith("## "):
            if current:
                sections[current] = "\n".join(lines).strip()
            current = line[3:].strip()
            lines   = []
        else:
            lines.append(line)

    if current:
        sections[current] = "\n".join(lines).strip()

    return sections


def extract_confidence_score(sections: dict) -> int:
    """
    Pull the numeric confidence score out of the CONFIDENCE SCORE section.
    Returns integer 1-10, or 0 if not found.
    """
    raw = sections.get("CONFIDENCE SCORE", "")
    for line in raw.split("\n"):
        if "Score:" in line:
            try:
                score_part = line.split("Score:")[1].strip()
                score = int(score_part.split("/")[0].strip())
                return min(max(score, 1), 10)
            except (ValueError, IndexError):
                pass
    return 0