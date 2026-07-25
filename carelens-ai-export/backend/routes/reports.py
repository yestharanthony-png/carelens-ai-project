from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional, Dict, Any, List
from pydantic import BaseModel
import json
import logging
from datetime import datetime

from services.ocr_service import OCRParserService
from services.rule_engine import ClinicalRuleEngine
from services.llm_provider import llm_engine
from sample_data import SAMPLE_REPORTS
from db.database import db_manager

router = APIRouter(prefix="/api/reports", tags=["Reports"])
logger = logging.getLogger("meditwin.routes.reports")

class ReviewDecisionRequest(BaseModel):
    findings_decisions: List[Dict[str, Any]] # e.g. [{"parameter": "Fasting Blood Glucose", "status": "accepted", "notes": "Confirmed"}]

def generate_local_llm_insights(patient_name: str, age: int, gender: str, lab_values: Dict[str, float], 
                                medications: List[str], diagnosis: str, findings: List[Dict[str, Any]], 
                                drug_alerts: List[Dict[str, Any]], risks: Dict[str, Any]) -> Dict[str, Any]:
    """Uses local Medical LLM (via Ollama) to generate clinical summaries and patient recommendations based purely on structured data."""
    
    prompt = f"""
Clinical Report Summary Request:
Patient Name: {patient_name}
Age: {age} | Gender: {gender}
Primary Diagnosis: {diagnosis}
Current Medications: {', '.join(medications) if medications else 'None reported'}

Extracted Biomarkers & Lab Results:
{json.dumps(lab_values, indent=2)}

Deterministic Clinical Rule Flags (Fired Rules):
{json.dumps(findings, indent=2)}

Drug Interaction & Safety Warnings:
{json.dumps(drug_alerts, indent=2)}

Calculated Health Twin Risk Profile:
{json.dumps(risks, indent=2)}

Please provide a 2-part clinical evaluation:
1. DOCTOR SUMMARY: Advanced, precise medical summary for the treating physician, highlighting critical biomarker deviations, drug interactions, and recommended diagnostic workups.
2. PATIENT SUMMARY: Empathetic, simple, jargon-free explanation for the patient with 3 clear immediate action items.

Format output as plain text with distinct sections '[DOCTOR SUMMARY]' and '[PATIENT SUMMARY]'.
"""

    llm_result = llm_engine.generate(prompt=prompt)
    raw_response = llm_result.get("raw_response", "")
    
    # Save prompt log to DB
    db_manager.insert("llm_logs", {
        "timestamp": datetime.now().isoformat(),
        "model": llm_result.get("model", "local-ollama"),
        "prompt": prompt,
        "raw_response": raw_response
    })

    # Parse response into doctor & patient summaries
    doctor_summary = "DOCTOR SUMMARY:\n"
    patient_summary = "PATIENT SUMMARY:\n"
    
    if "[DOCTOR SUMMARY]" in raw_response and "[PATIENT SUMMARY]" in raw_response:
        parts = raw_response.split("[PATIENT SUMMARY]")
        doctor_summary = parts[0].replace("[DOCTOR SUMMARY]", "").strip()
        patient_summary = parts[1].strip()
    elif "PATIENT SUMMARY" in raw_response:
        parts = raw_response.split("PATIENT SUMMARY")
        doctor_summary = parts[0].replace("DOCTOR SUMMARY", "").strip()
        patient_summary = parts[1].strip()
    else:
        doctor_summary = raw_response
        patient_summary = "Please review your full report with your primary care provider."

    return {
        "doctor_summary": doctor_summary,
        "patient_summary": patient_summary,
        "prompt_sent": prompt,
        "raw_llm_response": raw_response,
        "model_used": llm_result.get("model", "cloud-llm"),
        "llm_success": llm_result.get("success", False)
    }

def process_and_save_report(raw_data: Dict[str, Any], filename: str = "Manual Upload") -> Dict[str, Any]:
    """Helper method to execute full clinical processing pipeline and persist to SQLite Health Twin Vault."""
    patient_name = raw_data.get("patient_name", "Unknown Patient")
    age = raw_data.get("age", 50)
    gender = raw_data.get("gender", "Male")
    lab_values = raw_data.get("lab_values", {})
    medications = raw_data.get("medications", [])
    diagnosis = raw_data.get("diagnosis", "Clinical Evaluation Pending")
    raw_text = raw_data.get("raw_text", "")

    # 1. Clinical Rule Engine Evaluation
    findings = ClinicalRuleEngine.evaluate_lab_values(raw_data["lab_values"])
    drug_alerts = ClinicalRuleEngine.check_drug_interactions(raw_data["medications"], raw_data["lab_values"])
    risks = ClinicalRuleEngine.calculate_risks(findings, drug_alerts, age=raw_data.get("age", 50))

    # 4. Follow-Up Reminders
    reminders = ClinicalRuleEngine.generate_followup_reminders(lab_values, risks, findings)

    # 5. Local LLM Clinical Analysis
    llm_output = generate_local_llm_insights(
        patient_name=patient_name,
        age=age,
        gender=gender,
        lab_values=lab_values,
        medications=medications,
        diagnosis=diagnosis,
        findings=findings,
        drug_alerts=drug_alerts,
        risks=risks
    )

    report_timestamp = datetime.now().isoformat()
    report_id = f"rep_{int(datetime.now().timestamp() * 1000)}"

    # Default HITL review state (pending review)
    hitl_status = "PENDING_REVIEW"
    hitl_decisions = [
        {"parameter": f["parameter"], "status": "pending", "rule_fired": f.get("rule_fired")} for f in findings
    ]

    report_record = {
        "report_id": report_id,
        "filename": filename,
        "patient_name": patient_name,
        "age": age,
        "gender": gender,
        "diagnosis": diagnosis,
        "medications": medications,
        "lab_values": lab_values,
        "findings": findings,
        "drug_alerts": drug_alerts,
        "risks": risks,
        "reminders": reminders,
        "doctor_summary": llm_output["doctor_summary"],
        "patient_summary": llm_output["patient_summary"],
        "llm_prompt": llm_output["prompt_sent"],
        "llm_raw_response": llm_output["raw_llm_response"],
        "model_used": llm_output["model_used"],
        "raw_ocr_text": raw_text,
        "hitl_status": hitl_status,
        "hitl_decisions": hitl_decisions,
        "created_at": report_timestamp
    }

    # Persist Report to SQLite
    db_manager.insert("reports", report_record)

    # Update Patient Health Twin Profile
    overall_risk = "High" if any(r["level"] == "High" for r in risks.values()) else ("Medium" if any(r["level"] == "Medium" for r in risks.values()) else "Low")

    patient_profile = {
        "_id": f"pat_{patient_name.lower().replace(' ', '_')}",
        "patient_name": patient_name,
        "age": age,
        "gender": gender,
        "current_conditions": diagnosis,
        "current_medications": medications,
        "latest_risk_level": overall_risk,
        "last_report_date": report_timestamp,
        "latest_report_id": report_id,
        "lab_history": lab_values
    }
    db_manager.insert("patients", patient_profile)

    return report_record


@router.post("/analyze")
async def analyze_report_file(file: Optional[UploadFile] = File(None), text: Optional[str] = Form(None)):
    """API endpoint to upload PDF/Image or raw text and execute end-to-end pipeline."""
    filename = "Uploaded Document"
    if file:
        filename = file.filename
        content = await file.read()
        extracted_text = OCRParserService.extract_text_from_file(content, filename)
    elif text:
        extracted_text = text
    else:
        raise HTTPException(status_code=400, detail="Please upload a file or submit report text.")

    try:
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract any text from the provided file. Ensure it is a valid medical report.")

        parsed_data = OCRParserService.parse_structured_data(extracted_text)
        analyzed_report = process_and_save_report(parsed_data, filename=filename)
        return analyzed_report
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing report: {e}")
        raise HTTPException(status_code=400, detail=f"Failed to process report: {str(e)}")


@router.post("/{report_id}/hitl-review")
def update_hitl_review(report_id: str, review_req: ReviewDecisionRequest):
    """Human-in-the-loop decision recording endpoint. Requires clinician review before report finalization."""
    report = db_manager.get_by_id("reports", report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    report["hitl_decisions"] = review_req.findings_decisions
    report["hitl_status"] = "APPROVED" if all(d.get("status") in ["accepted", "edited", "rejected"] for d in review_req.findings_decisions) else "PARTIAL_REVIEW"
    report["reviewed_at"] = datetime.now().isoformat()

    db_manager.insert("reports", report)
    return {"status": "success", "hitl_status": report["hitl_status"], "report": report}


@router.get("/{report_id}/final-export")
def get_final_export(report_id: str):
    """Generates exported final Doctor & Patient summary report, gated by HITL review status."""
    report = db_manager.get_by_id("reports", report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    if report.get("hitl_status") not in ["APPROVED", "PARTIAL_REVIEW"]:
        # Strict server-side block
        raise HTTPException(
            status_code=403, 
            detail="Human-in-the-Loop review is required before exporting final report summary. Please accept or reject all findings."
        )

    return {
        "gated": False,
        "report_id": report_id,
        "patient_name": report.get("patient_name"),
        "doctor_summary": report.get("doctor_summary"),
        "patient_summary": report.get("patient_summary"),
        "findings": report.get("findings"),
        "hitl_decisions": report.get("hitl_decisions"),
        "model_used": report.get("model_used"),
        "export_date": datetime.now().isoformat()
    }


@router.get("/all")
def get_all_reports():
    """Retrieves all saved medical reports from SQLite Vault."""
    return db_manager.get_all("reports", limit=30)


@router.get("/{report_id}")
def get_report_by_id(report_id: str):
    report = db_manager.get_by_id("reports", report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report
