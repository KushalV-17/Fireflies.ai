import hashlib
import hmac
import os
import re
import secrets
import time

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError

from .database import get_db
from .models import LoginSession, Meeting, User

router = APIRouter(prefix="/api/auth")
COOKIE = "workspace_session"


class Credentials(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def email_address(cls, value):
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Enter a valid email")
        return value


class Registration(Credentials):
    name: str = Field(min_length=1, max_length=100)

    @field_validator("name")
    @classmethod
    def name_value(cls, value):
        if not value.strip():
            raise ValueError("Enter your name")
        return value.strip()


def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1)
    return salt + ":" + digest.hex()


def current_user(request: Request, db=Depends(get_db)):
    if os.getenv("AUTH_MODE", "demo") == "demo":
        user = db.scalar(select(User).where(User.email == "alex.demo@example.test"))
        if not user:
            user = User(
                name="Aaditi Vithal", email="alex.demo@example.test", password_hash="demo-disabled"
            )
            db.add(user)
            try:
                db.commit()
            except IntegrityError:
                db.rollback()
                user = db.scalar(select(User).where(User.email == "alex.demo@example.test"))
        user.name = "Aaditi Vithal"
        db.execute(update(Meeting).where(Meeting.owner_id.is_(None)).values(owner_id=user.id))
        db.commit()
        return user
    token = request.cookies.get(COOKIE, "")
    session = db.get(LoginSession, hashlib.sha256(token.encode()).hexdigest())
    if not session or session.expires_at <= time.time():
        raise HTTPException(401, "Please sign in to continue.")
    user = db.get(User, session.user_id)
    if not user:
        raise HTTPException(401, "Please sign in to continue.")
    return user


def public(user):
    return {"id": user.id, "name": user.name, "email": user.email, "created_at": user.created_at}


def start_session(user, response, db):
    token = secrets.token_urlsafe(32)
    db.add(
        LoginSession(
            token_hash=hashlib.sha256(token.encode()).hexdigest(),
            user_id=user.id,
            expires_at=time.time() + 604800,
        )
    )
    db.commit()
    response.set_cookie(
        COOKIE,
        token,
        httponly=True,
        secure=os.getenv("COOKIE_SECURE") == "true",
        samesite="lax",
        max_age=604800,
        path="/",
    )
    return public(user)


@router.post("/signup", status_code=201)
def signup(data: Registration, response: Response, db=Depends(get_db)):
    user = User(name=data.name, email=data.email, password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "An account with this email already exists.") from None
    return start_session(user, response, db)


@router.post("/signin")
def signin(data: Credentials, response: Response, db=Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email))
    stored = (
        user.password_hash
        if user and ":" in user.password_hash
        else hash_password("dummy-password")
    )
    candidate = hash_password(data.password, stored.split(":")[0])
    if not user or ":" not in user.password_hash or not hmac.compare_digest(candidate, stored):
        raise HTTPException(401, "Email or password is incorrect.")
    return start_session(user, response, db)


@router.get("/me")
def me(user=Depends(current_user)):
    return public(user)


@router.post("/signout", status_code=204)
def signout(request: Request, response: Response, db=Depends(get_db)):
    token = request.cookies.get(COOKIE, "")
    session = db.get(LoginSession, hashlib.sha256(token.encode()).hexdigest())
    if session:
        db.delete(session)
        db.commit()
    response.delete_cookie(COOKIE, path="/")
