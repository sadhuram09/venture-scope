from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ─── AUTH ────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email:    str = Field(..., example="analyst@vc.com")
    password: str = Field(..., min_length=8, example="securepass123")
    name:     str = Field(..., example="John Smith")

class LoginRequest(BaseModel):
    email:    str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    expires_in:   int = 3600
    user_name:    str
    user_email:   str


# ─── ANALYSIS ────────────────────────────────────────────────────
class AnalyzeRequest(BaseModel):
    startup_name: str  = Field(..., min_length=1, max_length=100, example="Stripe")
    sector:       str  = Field(default="Unknown", example="Fintech")
    stage:        str  = Field(default="Unknown", example="Series B")
    description:  str  = Field(default="", max_length=500, example="Online payment processing platform")

class JobStatusResponse(BaseModel):
    job_id:     str
    status:     str   # queued | running | completed | failed
    startup:    str
    created_at: str
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    progress:   int   = 0     # 0-100
    message:    str   = ""

class AgentResult(BaseModel):
    agent:       str
    findings:    Optional[str]
    confidence:  int  = 0
    tokens_used: int  = 0
    elapsed:     float = 0
    error:       Optional[str] = None

class AnalysisResult(BaseModel):
    job_id:         str
    startup:        str
    sector:         str
    stage:          str
    status:         str
    created_at:     str
    completed_at:   Optional[str]
    elapsed_seconds: float
    total_tokens:   int
    critic_verdict: str
    recommendation: str
    score:          float
    agents:         dict
    critic:         Optional[dict]
    reconciler:     Optional[dict]


# ─── HISTORY ─────────────────────────────────────────────────────
class HistoryItem(BaseModel):
    job_id:         str
    startup:        str
    sector:         str
    stage:          str
    status:         str
    created_at:     str
    completed_at:   Optional[str]
    recommendation: Optional[str]
    score:          Optional[float]
    total_tokens:   Optional[int]

class HistoryResponse(BaseModel):
    items: List[HistoryItem]
    total: int