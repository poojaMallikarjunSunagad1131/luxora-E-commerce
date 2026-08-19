import os
from pathlib import Path

from dotenv import load_dotenv, find_dotenv

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base


# ==========================================
# LOAD .ENV FILE
# ==========================================

dotenv_path = find_dotenv()

if dotenv_path:
    load_dotenv(dotenv_path)
else:
    env_file = Path(__file__).resolve().parents[1] / ".env"

    if env_file.exists():
        load_dotenv(env_file)


# ==========================================
# DATABASE URL
# ==========================================

base_dir = Path(__file__).resolve().parents[1]
default_db_path = base_dir / "luxora.db"
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite:///{default_db_path}"
)


# ==========================================
# DATABASE ENGINE
# ==========================================

engine_kwargs = {}

if DATABASE_URL.startswith("sqlite"):
    engine_kwargs["connect_args"] = {
        "check_same_thread": False
    }


engine = create_engine(
    DATABASE_URL,
    **engine_kwargs
)


# ==========================================
# DATABASE SESSION
# ==========================================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# ==========================================
# BASE CLASS
# ==========================================

Base = declarative_base()


# ==========================================
# DATABASE DEPENDENCY
# ==========================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()