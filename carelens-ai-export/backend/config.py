import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "MEDITWIN AI - Intelligent Healthcare Analysis & Guidance"
    TAGLINE: str = "Intelligent Healthcare Analysis & Guidance"
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "llama3-70b-8192")
    SQLITE_DB_PATH: str = os.getenv("SQLITE_DB_PATH", "meditwin.db")
    MONGODB_URI: str = os.getenv("MONGODB_URI", "")
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "meditwin_db")
    PORT: int = int(os.getenv("PORT", 8080))
    HOST: str = os.getenv("HOST", "0.0.0.0")

settings = Settings()
