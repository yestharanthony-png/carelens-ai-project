import sys
import logging
from sample_data import SAMPLE_REPORTS
from services.ocr_service import OCRParserService
from services.rule_engine import ClinicalRuleEngine
from services.gemini_service import GeminiClinicalService
from routes.reports import process_and_save_report
from db.database import db_manager

def run_tests():
    print("=== STARTING CARELENS AI BACKEND VERIFICATION ===")

    # 1. Test Sample Reports
    assert len(SAMPLE_REPORTS) >= 3, "Sample reports missing!"
    print("[PASS] Sample reports dataset loaded (3 reports).")

    # 2. Test Rule Engine & Abnormal Values Detection
    sample_labs = {"glucose": 185, "cholesterol": 250, "potassium": 3.1, "creatinine": 1.1}
    findings = ClinicalRuleEngine.evaluate_lab_values(sample_labs)
    abnormal_keys = [f["key"] for f in findings if f["status"] != "Normal"]
    assert "glucose" in abnormal_keys, "Glucose > 140 not flagged!"
    assert "cholesterol" in abnormal_keys, "Cholesterol > 240 not flagged!"
    assert "potassium" in abnormal_keys, "Potassium < 3.5 not flagged!"
    print("[PASS] Clinical Rule Engine flags Glucose > 140, Cholesterol > 240, Potassium < 3.5 accurately.")

    # 3. Test Drug Interaction Checker
    meds = ["Metformin 500mg", "Furosemide 40mg"]
    alerts = ClinicalRuleEngine.check_drug_interactions(meds, sample_labs)
    assert len(alerts) >= 1, "Drug interaction alert failed!"
    assert "Furosemide" in alerts[0]["drug"], "Furosemide alert failed!"
    print(f"[PASS] Drug Interaction Checker flagged: '{alerts[0]['title']}'.")

    # 4. Test Risk Predictions
    risks = ClinicalRuleEngine.calculate_risks(sample_labs, age=52)
    assert risks["diabetes_risk"]["level"] == "High", "Diabetes risk calculation failed!"
    assert risks["heart_risk"]["level"] == "High", "Heart risk calculation failed!"
    print(f"[PASS] Risk Calculator calculated: Diabetes Risk = {risks['diabetes_risk']['score']}%, Heart Risk = {risks['heart_risk']['score']}%.")

    # 5. Test Process & Save Pipeline
    sample = SAMPLE_REPORTS[0]
    result = process_and_save_report(sample, filename="Test Report")
    assert result["report_id"].startswith("rep_"), "Report ID creation failed!"
    assert result["patient_name"] == "John Doe", "Patient name parsing failed!"
    print(f"[PASS] End-to-end report processing pipeline saved report '{result['report_id']}' to Health Memory Vault.")

    # 6. Test Patient Health Twin Retrieval
    saved_patient = db_manager.get_all("patients", query={"patient_name": "John Doe"})
    assert len(saved_patient) > 0, "Health Memory Vault patient retrieval failed!"
    print(f"[PASS] Health Twin Profile retrieved for '{saved_patient[0]['patient_name']}' with Risk Level '{saved_patient[0]['latest_risk_level']}'.")

    print("\n=== ALL CARELENS AI BACKEND TESTS PASSED SUCCESSFULLY! ===")

if __name__ == "__main__":
    run_tests()
