import time
import threading
from utils.logger import get_logger

logger = get_logger("rate_limiter")

class RateLimiter:
    """
    Sliding 60s window rate limiter for Groq free tier.
    Tracks actual tokens used per request.
    """
    def __init__(self, max_requests_per_min: int = 28, max_tokens_per_min: int = 5900):
        self.max_requests = max_requests_per_min
        self.max_tokens   = max_tokens_per_min
        self.log          = []   # list of [timestamp, tokens, req_id]
        self.lock         = threading.Lock()
        self._counter     = 0

    def _clean(self):
        cutoff   = time.time() - 60
        self.log = [e for e in self.log if e[0] > cutoff]

    def wait_if_needed(self, estimated_tokens: int = 700) -> str:
        while True:
            with self.lock:
                self._clean()
                req_count   = len(self.log)
                token_total = sum(e[1] for e in self.log)

                if req_count < self.max_requests and (token_total + estimated_tokens) <= self.max_tokens:
                    self._counter += 1
                    req_id = str(self._counter)
                    self.log.append([time.time(), estimated_tokens, req_id])
                    return req_id

                parts = []
                if req_count >= self.max_requests:
                    parts.append(f"requests {req_count}/{self.max_requests}")
                if (token_total + estimated_tokens) > self.max_tokens:
                    parts.append(f"tokens {token_total}/{self.max_tokens}")
                logger.warning(f"Rate limit ({', '.join(parts)}) — waiting 2s")

            time.sleep(2)

    def record_actual_tokens(self, req_id: str, actual_tokens: int):
        """Replace estimated tokens with actual after API call completes."""
        with self.lock:
            for entry in self.log:
                if entry[2] == req_id:
                    entry[1] = actual_tokens
                    return


# Global singleton — shared across all agent threads
groq_rate_limiter = RateLimiter(
    max_requests_per_min=28,
    max_tokens_per_min=9000
)