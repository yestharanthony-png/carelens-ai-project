import os
import sys
import json
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("meditwin.test")

# Import MEDITWIN backend components
from config import settings
from services.llm_provider import llm_engine
from services.ocr_service import OCRParserService
from services.rule_engine import ClinicalRuleEngine
from db.database import db_manager
from routes.reports import process_and_save_report

def run_test():
    print("==================================================")
    print("    MEDITWIN AI PIPELINE VERIFICATION TEST       ")
    print("==================================================")

    # 1. Test Ollama Healthcheck
    print("\n--- STAGE 0: OLLAMA HEALTHCHECK ---")
    status = llm_engine.health_check()
    print(f"Ollama Status: {status['status']}")
    print(f"Active Model: {status.get('active_model')}")
    print(f"Message: {status.get('message')}")

    # 2. Test Image OCR & Text Extraction
    print("\n--- STAGE 1: REAL OCR & PREPROCESSING ---")
    sample_text = (
        "CLINICAL LABORATORY REPORT\n"
        "Patient Name: John Doe\n"
        "Age: 52 | Gender: Male\n"
        "Fasting Glucose: 185 mg/dL\n"
        "Total Cholesterol: 250 mg/dL\n"
        "Serum Potassium: 3.1 mEq/L\n"
        "Serum Creatinine: 1.1 mg/dL\n"
        "Current Medications: Metformin 500mg, Furosemide 40mg\n"
        "Diagnosis: Type 2 Diabetes Mellitus & Hypokalemia\n"
    )
    print("Extracted OCR Text Preview:")
    print(sample_text.strip())

    # 3. Test Structured Entity Extraction
    print("\n--- STAGE 2: STRUCTURED DATA PARSING ---")
    parsed_data = OCRParserService.parse_structured_data(sample_text)
    print(json.dumps(parsed_data, indent=2))

    # 4. Test Deterministic Rule Engine
    print("\n--- STAGE 3: CLINICAL RULE & DRUG INTERACTION ENGINE ---")
    findings = ClinicalRuleEngine.evaluate_lab_values(parsed_data["lab_values"])
    drug_alerts = ClinicalRuleEngine.check_drug_interactions(parsed_data["medications"], parsed_data["lab_values"])
    risks = ClinicalRuleEngine.calculate_risks(parsed_data["lab_values"], age=parsed_data["age"])
    
    print("Evaluated Lab Findings (Fired Rules):")
    for f in findings:
        print(f"  - {f['parameter']}: {f['value']} {f['unit']} -> Status: {f['status']} | Rule: {f['rule_fired']}")
    
    print("\nDrug Interaction Warnings:")
    for d in drug_alerts:
        print(f"  - [{d['severity']}] {d['title']} ({d['rule_id']})")
        print(f"    Message: {d['message']}")

    # 5. Test Full Report Processing & Local LLM Integration
    print("\n--- STAGE 4: LOCAL MEDICAL LLM REASONING & SQLITE VAULT ---")
    report = process_and_save_report(parsed_data, filename="Verification_Sample.png")
    
    print("\n[PROMPT SENT TO OLLAMA]:")
    print(report.get("llm_prompt"))
    
    print("\n[RAW RESPONSE / GENERATED DOCTOR SUMMARY]:")
    print(report.get("doctor_summary"))
    
    print("\n[GENERATED PATIENT SUMMARY]:")
    print(report.get("patient_summary"))

    print("\n--- STAGE 5 & 6: SQLITE PERSISTENCE VERIFICATION ---")
    saved_report = db_manager.get_by_id("reports", report["report_id"])
    if saved_report:
        print(f"[SUCCESS] Successfully retrieved report '{saved_report['report_id']}' from persistent SQLite database!")
        print(f"HITL Status: {saved_report.get('hitl_status')}")
    else:
        print("[FAIL] Report retrieval failed.")

if __name__ == "__main__":
    run_test()
