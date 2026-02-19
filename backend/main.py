from __future__ import annotations

# ✅ Load .env FIRST (before importing auth.py)
from dotenv import load_dotenv
load_dotenv()

import io
import json
import uuid
from pathlib import Path
from typing import Optional, List

from fastapi import FastAPI, Depends, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from PIL import Image

from db import init_db, get_db, User, SessionLocal, Design
from auth import hash_password, verify_password, create_access_token, decode_token
from inference import ensure_loaded, predict_multi_tag, IMG_SIZE

MAX_UPLOAD_MB = 10
MAX_BYTES = MAX_UPLOAD_MB * 1024 * 1024

app = FastAPI(title="AI Fashion Tagger API", version="1.0")

# ✅ Uploads (local persistent storage)
UPLOAD_DIR = Path("uploads")
DESIGNS_DIR = UPLOAD_DIR / "designs"
DESIGNS_DIR.mkdir(parents=True, exist_ok=True)

# Serve files: /uploads/designs/<file>
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# ✅ CORS (single middleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_origin_regex=r"^http://localhost:\d+$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# ----------------------------
# Pydantic models
# ----------------------------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class CreateUserRequest(BaseModel):
    email: EmailStr
    password: str
    role: str  # customer | designer
    full_name: str
    phone: str
    bio: Optional[str] = None


class UpdateProfileRequest(BaseModel):
    full_name: str
    phone: str
    bio: Optional[str] = None


# ----------------------------
# Auth helpers
# ----------------------------
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    try:
        payload = decode_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    return user


def require_designer(user: User = Depends(get_current_user)) -> User:
    if user.role != "designer":
        raise HTTPException(status_code=403, detail="Designer role required")
    return user


def user_payload(u: User) -> dict:
    return {
        "id": u.id,
        "email": u.email,
        "role": u.role,
        "full_name": getattr(u, "full_name", "") or "",
        "phone": getattr(u, "phone", "") or "",
        "bio": getattr(u, "bio", None),
    }


# ----------------------------
# Startup
# ----------------------------
@app.on_event("startup")
def startup():
    init_db()

    # default designer user (MVP)
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@fashion.ai").first()
        if not admin:
            admin = User(
                email="admin@fashion.ai",
                password_hash=hash_password("Admin@12345"),
                role="designer",
                full_name="Admin Designer",
                phone="0000000000",
                bio="Default admin designer account",
                is_active=True,
            )
            db.add(admin)
            db.commit()
    finally:
        db.close()

    # warm model load
    ensure_loaded()


@app.get("/health")
def health():
    return {"ok": True}


# ----------------------------
# Auth endpoints
# ----------------------------
@app.post("/auth/register")
def register(req: CreateUserRequest, db: Session = Depends(get_db)):
    role = (req.role or "").strip().lower()
    if role not in ("customer", "designer"):
        raise HTTPException(status_code=400, detail="role must be 'customer' or 'designer'")

    full_name = (req.full_name or "").strip()
    phone = (req.phone or "").strip()
    bio = (req.bio or "").strip() if req.bio else None

    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required")
    if not phone:
        raise HTTPException(status_code=400, detail="Phone number is required")

    exists = db.query(User).filter(User.email == req.email).first()
    if exists:
        raise HTTPException(status_code=409, detail="Email already exists")

    u = User(
        email=req.email,
        password_hash=hash_password(req.password),
        role=role,
        full_name=full_name,
        phone=phone,
        bio=bio,
        is_active=True,
    )
    db.add(u)
    db.commit()
    db.refresh(u)

    token = create_access_token({"sub": str(u.id), "role": u.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_payload(u),
    }


@app.post("/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="User inactive")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_payload(user),
    }


@app.get("/auth/me")
def me(user: User = Depends(get_current_user)):
    return user_payload(user)


@app.put("/profile")
def update_profile(req: UpdateProfileRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    full_name = (req.full_name or "").strip()
    phone = (req.phone or "").strip()
    bio = (req.bio or "").strip() if req.bio else None

    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required")
    if not phone:
        raise HTTPException(status_code=400, detail="Phone number is required")

    user.full_name = full_name
    user.phone = phone
    user.bio = bio

    db.add(user)
    db.commit()
    db.refresh(user)

    return user_payload(user)


# ----------------------------
# (Keep) admin user management - designer only
# ----------------------------
@app.post("/users")
def create_user(req: CreateUserRequest, db: Session = Depends(get_db), _: User = Depends(require_designer)):
    role = (req.role or "").strip().lower()
    if role not in ("customer", "designer"):
        raise HTTPException(status_code=400, detail="role must be 'customer' or 'designer'")

    full_name = (req.full_name or "").strip()
    phone = (req.phone or "").strip()
    bio = (req.bio or "").strip() if req.bio else None

    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required")
    if not phone:
        raise HTTPException(status_code=400, detail="Phone number is required")

    exists = db.query(User).filter(User.email == req.email).first()
    if exists:
        raise HTTPException(status_code=409, detail="Email already exists")

    u = User(
        email=req.email,
        password_hash=hash_password(req.password),
        role=role,
        full_name=full_name,
        phone=phone,
        bio=bio,
        is_active=True,
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return user_payload(u)


@app.get("/users")
def list_users(db: Session = Depends(get_db), _: User = Depends(require_designer)):
    users = db.query(User).order_by(User.id.desc()).all()
    return [user_payload(u) for u in users]


# ----------------------------
# Predict (auth required)
# ----------------------------
@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    threshold: float = 0.35,
    top_k: int = 5,
    user: User = Depends(get_current_user),
):
    if threshold < 0 or threshold > 1:
        raise HTTPException(status_code=400, detail="threshold must be between 0 and 1")
    if top_k < 1 or top_k > 50:
        raise HTTPException(status_code=400, detail="top_k must be between 1 and 50")

    content = await file.read()
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"File too large (max {MAX_UPLOAD_MB}MB)")

    try:
        img = Image.open(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image")

    result = predict_multi_tag(img, threshold=threshold, top_k=top_k)

    return {
        "filename": file.filename,
        "image_size": IMG_SIZE,
        "threshold": threshold,
        "top_k": top_k,
        "requested_by": {"id": user.id, "role": user.role},
        "top_tags": result["top_tags"],
        "raw_probabilities": result["raw_probabilities"],
    }


# ----------------------------
# Designer creates design post
# ----------------------------
@app.post("/designs")
async def create_design(
    file: UploadFile = File(...),
    title: str = Form(...),  # ✅ required and works with FormData
    user: User = Depends(require_designer),
    db: Session = Depends(get_db),
):
    title = (title or "").strip()
    if not title:
        raise HTTPException(status_code=400, detail="Title is required")

    content = await file.read()
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"File too large (max {MAX_UPLOAD_MB}MB)")

    try:
        img = Image.open(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image")

    pred = predict_multi_tag(img, threshold=0.35, top_k=8)
    top_tags = pred["top_tags"]
    top_labels = [t["label"] for t in top_tags]

    # Save file to disk
    ext = (Path(file.filename).suffix or ".jpg").lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        ext = ".jpg"

    fname = f"{uuid.uuid4().hex}{ext}"
    image_key = f"designs/{fname}"
    out_path = UPLOAD_DIR / image_key
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(content)

    d = Design(
        designer_id=user.id,
        image_key=image_key,
        title=title,
        tags_json=json.dumps(top_tags),
        top_tags_json=json.dumps(top_labels),
    )
    db.add(d)
    db.commit()
    db.refresh(d)

    return {
        "id": d.id,
        "title": d.title,
        "image_url": f"/uploads/{d.image_key}",
        "top_tags": top_tags,
        "top_labels": top_labels,
        "designer": user_payload(user),
        "created_at": str(d.created_at),
    }


# ----------------------------
# Public home feed + tag filter
# ----------------------------
@app.get("/designs")
def list_designs(tag: Optional[str] = None, limit: int = 30, offset: int = 0, db: Session = Depends(get_db)):
    q = db.query(Design).order_by(Design.id.desc())

    if tag:
        t = tag.strip()
        q = q.filter(Design.top_tags_json.like(f'%"{t}"%'))

    rows = q.offset(offset).limit(min(limit, 100)).all()

    out = []
    for d in rows:
        designer = db.query(User).filter(User.id == d.designer_id).first()

        out.append({
            "id": d.id,
            "title": d.title,
            "image_url": f"/uploads/{d.image_key}",
            "top_tags": json.loads(d.tags_json),
            "top_labels": json.loads(d.top_tags_json),
            "designer_id": d.designer_id,
            "designer": user_payload(designer) if designer else None,
            "created_at": str(d.created_at),
        })
    return out


# ----------------------------
# Customer upload reference -> predict -> match designs
# ----------------------------
@app.post("/match")
async def match_designs(
    file: UploadFile = File(...),
    threshold: float = 0.35,
    top_k: int = 5,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    content = await file.read()
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"File too large (max {MAX_UPLOAD_MB}MB)")

    try:
        img = Image.open(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image")

    pred = predict_multi_tag(img, threshold=threshold, top_k=top_k)
    customer_top_tags = pred["top_tags"]
    customer_labels = [t["label"] for t in customer_top_tags]
    customer_score = {t["label"]: float(t["score"]) for t in customer_top_tags}

    candidates = db.query(Design).order_by(Design.id.desc()).limit(300).all()

    ranked: List[tuple[float, Design]] = []
    for d in candidates:
        labels = set(json.loads(d.top_tags_json))
        overlap = labels.intersection(customer_labels)
        if not overlap:
            continue

        score = len(overlap) + sum(customer_score.get(x, 0.0) for x in overlap)
        ranked.append((score, d))

    ranked.sort(key=lambda x: x[0], reverse=True)
    ranked = ranked[:30]

    matches = []
    for score, d in ranked:
        designer = db.query(User).filter(User.id == d.designer_id).first()
        matches.append({
            "id": d.id,
            "title": d.title,
            "image_url": f"/uploads/{d.image_key}",
            "top_labels": json.loads(d.top_tags_json),
            "designer_id": d.designer_id,
            "designer": user_payload(designer) if designer else None,
            "match_score": float(score),
        })

    return {
        "customer_top_tags": customer_top_tags,
        "matches": matches,
    }
