import hashlib
import json
import os
import random
import smtplib
import time
from email.message import EmailMessage
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/auth", tags=["auth"])

USERS_FILE = Path(__file__).resolve().parents[2] / "data" / "users.json"
OTP_STORE = {}  # { email: { "otp": "123456", "expires": timestamp } }


class RegisterInput(BaseModel):
    name: str
    email: str
    company: str
    password: str


class LoginInput(BaseModel):
    email: str
    password: str


class ForgotPasswordInput(BaseModel):
    email: str


class ResetPasswordInput(BaseModel):
    email: str
    otp: str
    new_password: str


def _hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100_000,
    ).hex()


def _load_users() -> dict:
    if not USERS_FILE.exists():
        return {}
    try:
        return json.loads(USERS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_users(users: dict) -> None:
    USERS_FILE.parent.mkdir(parents=True, exist_ok=True)
    USERS_FILE.write_text(json.dumps(users, indent=2), encoding="utf-8")


def _send_otp_email(to_email: str, otp: str) -> bool:
    smtp_host = os.getenv("SMTP_HOST", "smtp-relay.brevo.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_pass = os.getenv("SMTP_PASS", "")
    sender_email = os.getenv("SMTP_FROM", smtp_user)

    if not smtp_user or not smtp_pass:
        return False

    msg = EmailMessage()
    msg["Subject"] = "FINANCE AI - Password Reset OTP"
    msg["From"] = sender_email
    msg["To"] = to_email
    msg.set_content(
        f"Hi,\n\nYour OTP to reset your FINANCE AI password is: {otp}\n"
        f"This OTP is valid for 10 minutes.\n\nIf you did not request this, ignore this email."
    )

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    return True


@router.post("/register")
def register_user(payload: RegisterInput):
    email = payload.email.strip().lower()
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    users = _load_users()
    if email in users:
        raise HTTPException(status_code=400, detail="Email already registered.")

    salt = os.urandom(16).hex()
    users[email] = {
        "name": payload.name.strip(),
        "email": email,
        "company": payload.company.strip(),
        "salt": salt,
        "password_hash": _hash_password(payload.password, salt),
    }
    _save_users(users)
    return {
        "message": "Account created successfully",
        "user": {
            "name": users[email]["name"],
            "email": email,
            "company": users[email]["company"],
        },
    }


@router.post("/login")
def login_user(payload: LoginInput):
    email = payload.email.strip().lower()
    users = _load_users()
    user = users.get(email)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    check_hash = _hash_password(payload.password, user["salt"])
    if check_hash != user["password_hash"]:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    return {
        "message": "Login successful",
        "user": {
            "name": user["name"],
            "email": email,
            "company": user["company"],
        },
    }


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordInput):
    email = payload.email.strip().lower()
    users = _load_users()
    if email not in users:
        raise HTTPException(status_code=404, detail="No account found with this email.")

    otp = f"{random.randint(100000, 999999)}"
    OTP_STORE[email] = {"otp": otp, "expires": time.time() + 600}  # 10 min

    email_sent = False
    try:
        email_sent = _send_otp_email(email, otp)
    except Exception as exc:
        print(f"[OTP Email Error] {exc}")

    if not email_sent:
        print(f"[DEMO OTP] Password reset OTP for {email}: {otp}")
        return {
            "message": "SMTP not configured yet. OTP generated for testing.",
            "email_sent": False,
            "demo_otp": otp,
        }

    return {"message": "OTP sent to your email.", "email_sent": True}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordInput):
    email = payload.email.strip().lower()
    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

    record = OTP_STORE.get(email)
    if not record or time.time() > record["expires"]:
        raise HTTPException(status_code=400, detail="OTP expired or not requested.")

    if payload.otp.strip() != record["otp"]:
        raise HTTPException(status_code=400, detail="Invalid OTP.")

    users = _load_users()
    if email not in users:
        raise HTTPException(status_code=404, detail="Account not found.")

    salt = os.urandom(16).hex()
    users[email]["salt"] = salt
    users[email]["password_hash"] = _hash_password(payload.new_password, salt)
    _save_users(users)
    OTP_STORE.pop(email, None)

    return {"message": "Password reset successful. Please sign in."}