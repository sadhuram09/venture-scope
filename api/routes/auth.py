import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from api.database import get_db, UserDB
from api.models import RegisterRequest, LoginRequest, TokenResponse
from api.auth import hash_password, verify_password, create_token, get_current_user
from utils.logger import get_logger

router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = get_logger("routes.auth")


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    # Check if email already exists
    existing = db.query(UserDB).filter(UserDB.email == req.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    user = UserDB(
        id        = str(uuid.uuid4()),
        email     = req.email.lower().strip(),
        name      = req.name.strip(),
        hashed_pw = hash_password(req.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_token(user.id, user.email)
    logger.info(f"New user registered: {user.email}")

    return TokenResponse(
        access_token = token,
        user_name    = user.name,
        user_email   = user.email,
    )


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(UserDB).filter(UserDB.email == req.email.lower()).first()

    if not user or not verify_password(req.password, user.hashed_pw):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is disabled"
        )

    token = create_token(user.id, user.email)
    logger.info(f"User logged in: {user.email}")

    return TokenResponse(
        access_token = token,
        user_name    = user.name,
        user_email   = user.email,
    )


@router.get("/me")
def get_me(current_user: UserDB = Depends(get_current_user)):
    """Returns current user info — used by frontend to verify token."""
    return {
        "user_id":    current_user.id,
        "email":      current_user.email,
        "name":       current_user.name,
        "created_at": str(current_user.created_at),
    }