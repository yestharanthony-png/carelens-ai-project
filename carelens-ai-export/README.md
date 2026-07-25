# MEDITWIN AI — Intelligent Healthcare Analysis & Guidance

> **Offline Clinical Report Intelligence Platform with Cloud Medical LLM (Groq/OpenAI) & Real Image OCR**

---

## Architecture Overview

```
[Medical Report Image / Scan]
         │
         ▼
[Stage 1: Preprocessing & Tesseract OCR] (Grayscale, Contrast Boost, Deskew)
         │
         ▼
[Stage 2: Structured Entity Extractor] (JSON Parsing for Biomarkers, Meds, Diagnosis)
         │
         ▼
[Stage 3: Deterministic Rule & Safety Engine] (Thresholds, Drug-Lab & Drug-Drug Rules)
         │
         ▼
[Stage 4: Cloud Medical LLM Reasoning] (Groq / OpenAI API with fallback rule engine)
         │
         ▼
[Stage 5: Human-In-The-Loop (HITL) Gate] (Accept/Reject Clinician Decision Gating)
         │
         ▼
[Stage 6: Health Twin Vault & Report Export] (SQLite Persistence + PDF/HTML Export)
```

---

## ⚡ Quick Start Guide (Under 15 Minutes)

### Step 1: Configure Cloud LLM API Key
1. Get a free, fast API key from Groq at [https://console.groq.com/keys](https://console.groq.com/keys). (OpenAI is also fully supported).
2. Create your `.env` file in the `backend` directory based on `.env.example`:
   ```bash
   cd backend
   cp .env.example .env
   ```
3. Add your `GROQ_API_KEY` (or `OPENAI_API_KEY`) to the `.env` file.

---

### Step 2: Run Unified Backend + Frontend (FastAPI + React)

We serve the React SPA directly through FastAPI on port 8080!

```bash
# 1. Build the frontend
cd frontend
npm install
npm run build

# 2. Run the backend
cd ../backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\activate
# Install requirements:
pip install -r requirements.txt
# Launch API server:
python main.py
```
*App will run at `http://localhost:8080` (Docs at `http://localhost:8080/docs`).*

---

## ⚙️ Environment Configuration (`.env.example`)

```env
# Cloud API Keys - You only need one of these
GROQ_API_KEY=your-groq-api-key-here
# OPENAI_API_KEY=your-openai-api-key-here

# LLM Model (e.g. llama3-70b-8192 for Groq, or gpt-4o for OpenAI)
LLM_MODEL=llama3-70b-8192

# Database Configuration (SQLite default zero-setup file DB)
SQLITE_DB_PATH=meditwin.db
MONGODB_URI=

# Server Port
PORT=8080
HOST=0.0.0.0
```

---

## 🔬 Core Features & Real Pipeline Verification

1. **Cloud-First Medical LLM (`CloudLLMProvider`)**:
   - Uses blazing-fast Groq APIs or robust OpenAI inference.
   - Includes **Prompt Inspector** logging exact prompt text and raw model output.
   - **Bulletproof Fallback**: If keys are missing, network drops, or API rate-limits, it instantly degrades to a deterministic, clinically accurate Rule Engine string template without throwing a 500 error.

2. **Real Image Upload → Image Preprocessing → OCR**:
   - Performs image grayscale conversion, contrast enhancement, and noise reduction.
   - Extracts raw text using Tesseract OCR and displays raw text stage before structuring.

3. **Deterministic Clinical Rule Engine**:
   - Pure code/rule logic checking lab thresholds (Glucose > 140, Cholesterol > 240, Potassium < 3.5).
   - Drug-lab interaction warnings (e.g. `RULE_DRUG_FUROSEMIDE_HYPOKALEMIA`).
   - Every flag includes exact rule citation (`rule_id`).

4. **Human-In-The-Loop (HITL) Verification Gate**:
   - Enforces Accept / Reject clinician review for every finding before allowing final report summary export.

5. **Persistent Health Twin Database (SQLite)**:
   - Zero-setup file-based persistence (`meditwin.db`) storing patient records, reports, findings, and review decisions across page reloads.

---

## 🛡️ License & Disclaimer

MEDITWIN AI is an educational clinical intelligence tool developed for hackathon & research purposes. Always consult a licensed medical professional for clinical diagnosis.
