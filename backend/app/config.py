import os
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///../dev.db")
if DATABASE_URL.startswith("file:"):
    DATABASE_URL = "sqlite:///" + DATABASE_URL[5:]

if DATABASE_URL.startswith("sqlite:///"):
    rel_path = DATABASE_URL[len("sqlite:///")]
    # Resolve relative to the backend directory (parent of app directory)
    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    abs_path = os.path.abspath(os.path.join(backend_dir, DATABASE_URL[len("sqlite:///"):]))
    DATABASE_URL = "sqlite:///" + abs_path
    print(f"Resolved SQLite DATABASE_URL to absolute path: {DATABASE_URL}")

JWT_SECRET = os.getenv("JWT_SECRET", "default_local_jwt_secret_key_64_chars_unicare")
FIREBASE_PROJECT_ID = os.getenv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", None)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
