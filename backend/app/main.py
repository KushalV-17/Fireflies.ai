import os
import time
from collections import defaultdict
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import inspect, text

from .api.meetings import router
from .auth import router as auth_router
from .database import Base, engine
from .seed import seed


@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(engine)
    if "owner_id" not in {c["name"] for c in inspect(engine).get_columns("meetings")}:
        with engine.begin() as connection:
            connection.execute(
                text("ALTER TABLE meetings ADD COLUMN owner_id INTEGER REFERENCES users(id)")
            )
            connection.execute(text("CREATE INDEX ix_meetings_owner_id ON meetings(owner_id)"))
    if "source" not in {c["name"] for c in inspect(engine).get_columns("summaries")}:
        with engine.begin() as connection:
            connection.execute(
                text("ALTER TABLE summaries ADD COLUMN source VARCHAR NOT NULL DEFAULT 'local'")
            )
    if os.getenv("SEED_DATA", "true").lower() == "true":
        seed()
    yield


app = FastAPI(title="Fireflies workspace API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)
app.include_router(router)
app.include_router(auth_router)


auth_attempts = defaultdict(list)


@app.middleware("http")
async def check_origin(request: Request, call_next):
    if request.method == "POST" and request.url.path in {"/api/auth/signin", "/api/auth/signup"}:
        address = request.client.host if request.client else "unknown"
        now = time.monotonic()
        for key in list(auth_attempts):
            auth_attempts[key] = [stamp for stamp in auth_attempts[key] if stamp > now - 60]
            if not auth_attempts[key]:
                del auth_attempts[key]
        attempts = auth_attempts[address]
        if len(attempts) >= 15:
            return JSONResponse(
                {"detail": "Too many attempts. Try again in a minute."}, status_code=429
            )
        attempts.append(now)
    if request.method in {"POST", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")
        allowed = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
        if origin and origin not in allowed:
            return JSONResponse({"detail": "Origin is not allowed."}, status_code=403)
    return await call_next(request)


@app.get("/health")
def health():
    return {"status": "ok"}
