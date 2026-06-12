from utils.config import MAX_STARTUP_NAME_LENGTH, MAX_DESCRIPTION_LENGTH

def validate_startup_context(context: dict) -> dict:
    """
    Validates and sanitizes startup context input.
    Returns cleaned context or raises ValueError.
    """
    name = context.get("name", "").strip()

    if not name:
        raise ValueError("Startup name cannot be empty.")

    if len(name) > MAX_STARTUP_NAME_LENGTH:
        raise ValueError(f"Startup name too long (max {MAX_STARTUP_NAME_LENGTH} chars).")

    # Strip any characters that could cause prompt injection
    forbidden = ["<", ">", "{", "}", "\\", "```"]
    for char in forbidden:
        name = name.replace(char, "")

    description = context.get("description", "").strip()
    if len(description) > MAX_DESCRIPTION_LENGTH:
        description = description[:MAX_DESCRIPTION_LENGTH] + "..."

    sector = context.get("sector", "Unknown").strip()
    stage  = context.get("stage", "Unknown").strip()

    return {
        "name":        name,
        "description": description,
        "sector":      sector,
        "stage":       stage,
    }