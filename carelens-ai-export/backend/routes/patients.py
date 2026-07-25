from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from db.database import db_manager
from sample_data import SAMPLE_REPORTS

router = APIRouter(prefix="/api/patients", tags=["Patients & Health Twin"])

@router.get("/list")
def list_patients():
    """Retrieves list of all patients stored in Health Memory Vault."""
    patients = db_manager.get_all("patients", limit=20)
    if not patients:
        # Fallback pre-populated list
        return [
            {"patient_name": "John Doe", "age": 52, "gender": "Male", "latest_risk_level": "High", "current_conditions": "Type 2 Diabetes, Hypokalemia"},
            {"patient_name": "Sarah Jenkins", "age": 61, "gender": "Female", "latest_risk_level": "High", "current_conditions": "Severe Hyperlipidemia, Stage 2 HTN"},
            {"patient_name": "Robert Chen", "age": 68, "gender": "Male", "latest_risk_level": "High", "current_conditions": "Diabetic Nephropathy, CKD Stage 3"}
        ]
    return patients


@router.get("/{patient_name}/twin")
def get_patient_health_twin(patient_name: str):
    """Retrieves patient's Health Twin profile, recent reports, current meds, and latest risk indicators."""
    # Find patient profile
    all_reports = db_manager.get_all("reports", query={"patient_name": patient_name})
    
    if not all_reports:
        # Check case-insensitive match or match first sample
        all_reports = [r for r in db_manager.get_all("reports") if r.get("patient_name", "").lower() == patient_name.lower()]

    if not all_reports:
        # Create initial report on the fly from sample if available
        sample = next((s for s in SAMPLE_REPORTS if s["patient_name"].lower() == patient_name.lower()), SAMPLE_REPORTS[0])
        from routes.reports import process_and_save_report
        latest_report = process_and_save_report(sample, filename="Health Twin Auto Init")
        all_reports = [latest_report]

    latest_report = all_reports[0]

    return {
        "patient_name": latest_report.get("patient_name", patient_name),
        "age": latest_report.get("age", 50),
        "gender": latest_report.get("gender", "Male"),
        "current_conditions": latest_report.get("diagnosis", "Clinical Evaluation Pending"),
        "current_medications": latest_report.get("medications", []),
        "latest_risk_level": "High" if any(r.get("level") == "High" for r in latest_report.get("risks", {}).values()) else "Medium",
        "last_report_date": latest_report.get("upload_date", ""),
        "risks": latest_report.get("risks", {}),
        "reminders": latest_report.get("reminders", []),
        "drug_alerts": latest_report.get("drug_alerts", []),
        "report_history": [
            {
                "report_id": r.get("report_id"),
                "filename": r.get("filename"),
                "upload_date": r.get("upload_date"),
                "diagnosis": r.get("diagnosis")
            } for r in all_reports
        ]
    }
