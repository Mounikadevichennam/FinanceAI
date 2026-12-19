from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from app.routes import auth, chat, invoices, memory, reminders
from app.services.db_service import init_db

app = FastAPI(title="Finora AP Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    db_ready = init_db()
    print(f"[Finora Startup] Supabase DB connected: {db_ready}")


app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(invoices.router)
app.include_router(memory.router)
app.include_router(reminders.router)


@app.get("/")
def root():
    return {"app": "Finora API", "status": "running"}


@app.get("/health")
def health():
    return {"ok": True}