import uvicorn
import os
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import logging

from config import settings
from routes.reports import router as reports_router, process_and_save_report
from routes.patients import router as patients_router
from routes.auth import router as auth_router
from routes.chatbot import router as chatbot_router
from sample_data import SAMPLE_REPORTS
from db.database import db_manager
from services.llm_provider import llm_engine

# Setup logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("meditwin.main")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="MEDITWIN AI - Intelligent Healthcare Analysis & Guidance powered by Cloud Medical LLM, Rule Engine, and Health Twin Vault.",
    version="2.0.0"
)

# Enable CORS for local Vite dev server & production frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth_router)
app.include_router(chatbot_router)
app.include_router(reports_router)
app.include_router(patients_router)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "Backend API is running and reachable"}

@app.on_event("startup")
def startup_event():
    logger.info("Initializing MEDITWIN AI Intelligent Healthcare Analysis & Guidance Platform...")
    
    # Startup check for Cloud LLM runtime
    status = llm_engine.health_check()
    logger.info(f"Cloud LLM Startup Status: {status}")

    # Pre-populate sample report into SQLite if empty
    existing = db_manager.get_all("reports", limit=1)
    if not existing:
        logger.info("Populating initial sample medical reports into Health Twin SQLite Vault...")
        for sample in SAMPLE_REPORTS:
            process_and_save_report(sample, filename=f"Preloaded - {sample['title']}")

# Hardcoding relative to CWD to ensure Uvicorn reload doesn't break __file__
dist_dir = os.path.abspath(os.path.join(os.getcwd(), "..", "frontend", "dist"))
if not os.path.exists(dist_dir):
    # Fallback if run from root directory
    dist_dir = os.path.abspath(os.path.join(os.getcwd(), "frontend", "dist"))
    
print(f"Checking for dist folder at: {dist_dir} - Exists? {os.path.exists(dist_dir)}")

if os.path.exists(dist_dir):
    app.mount("/assets", StaticFiles(directory=os.path.join(dist_dir, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            return {"error": "Not Found"}
        
        file_path = os.path.join(dist_dir, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
            
        return FileResponse(os.path.join(dist_dir, "index.html"))
else:
    @app.get("/")
    def root():
        ollama_info = llm_engine.health_check()
        return {
            "status": "online",
            "app": settings.PROJECT_NAME,
            "tagline": settings.TAGLINE,
            "docs": "/docs",
            "llm": ollama_info,
            "db": "SQLite Persistent Vault (meditwin.db)" if not db_manager.use_mongo else "Connected to MongoDB",
            "warning": "Frontend dist folder not found. Please run 'npm run build' in the frontend directory."
        }

if __name__ == "__main__":
    uvicorn.run("main:app", host=settings.HOST, port=settings.PORT, reload=True)
