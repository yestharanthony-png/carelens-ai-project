import sys
import os

# Ensure backend modules can be imported
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from routes.chatbot import chat_with_patient, ChatRequest, ChatMessage
from services.auth_service import TokenData
from db.database import db_manager

def main():
    # Insert dummy data for John Doe
    db_manager.insert("patients", {
        "patient_name": "Test Case",
        "latest_risk_level": "High",
        "current_conditions": "Hypertension",
        "latest_report_id": "test_rep_123"
    })
    
    db_manager.insert("reports", {
        "report_id": "test_rep_123",
        "patient_name": "Test Case",
        "findings": [
            {"parameter": "Total Cholesterol", "status": "High", "severity": "medium", "message": "High Total Cholesterol (250 mg/dL > 240 mg/dL)."},
            {"parameter": "Serum Potassium", "status": "Low", "severity": "medium", "message": "Hypokalemia Alert: Serum Potassium (3.1 mEq/L < 3.5 mEq/L)."}
        ],
        "drug_alerts": [],
        "risks": {
            "heart_risk": {"score": 65, "level": "High", "factors": ["Serum Potassium", "Total Cholesterol"]}
        }
    })

    req = ChatRequest(
        patient_name="Test Case",
        message="why is my cardiovascular risk high?",
        history=[]
    )
    user = TokenData(username="doctor@meditwin.com", role="doctor")

    # Simulate LLM failure by turning off LLM (it should fall back)
    # The chatbot code has `try... except` around llm_engine.generate
    # Wait, the fallback is in `except`. If the LLM throws, it hits fallback.
    # We will trigger the fallback manually if llm_engine is offline.
    print("Testing Chatbot Checkpoint 2 (with fallback)...")
    res = chat_with_patient(req, current_user=user)
    print("Chatbot Reply:", res)

if __name__ == '__main__':
    main()
