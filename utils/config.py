# Central configuration for all agents and orchestrator

# Model settings
GROQ_MODEL = "llama-3.3-70b-versatile"
TEMPERATURE = 0.3

# Per-agent token limits (some agents need more room than others)
AGENT_MAX_TOKENS = {
    "market":     1800,
    "founder":    1600,
    "competitor": 1800,
    "financial":  1800,
    "risk":       1400,
}

# Timeouts
AGENT_TIMEOUT    = 60   # seconds per agent API call
GLOBAL_TIMEOUT   = 90   # seconds max for any single agent future

# Retry settings
MAX_RETRIES      = 2
RETRY_BACKOFF    = 2.0  # seconds between retries

# Input validation
MAX_STARTUP_NAME_LENGTH  = 100
MAX_DESCRIPTION_LENGTH   = 500

# Logging
LOG_LEVEL = "INFO"