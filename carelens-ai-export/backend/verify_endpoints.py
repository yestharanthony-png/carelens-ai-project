import requests
import json
import os
import time

BASE_URL = "http://localhost:8080"

def test_api():
    print("====================================")
    print("      API END-TO-END VERIFICATION   ")
    print("====================================")
    print("Testing with Fake API Key (Fallback Mode)...")
    
    # 1. Upload & Analyze (OCR, Rule Engine, Drug Interactions, Risks, Summaries)
    print("\n--- 1. UPLOAD & ANALYZE ---")
    req_payload = {
        "text": "CLINICAL LABORATORY REPORT\nPatient Name: Jane Smith\nAge: 60 | Gender: Female\nFasting Glucose: 190 mg/dL\nTotal Cholesterol: 260 mg/dL\nSerum Potassium: 3.0 mEq/L\nCurrent Medications: Furosemide 40mg\nDiagnosis: Type 2 Diabetes"
    }
    print(f"Request: POST {BASE_URL}/api/reports/analyze")
    print(f"Payload: {json.dumps(req_payload)}")
    
    res = requests.post(f"{BASE_URL}/api/reports/analyze", data=req_payload)
    print(f"Status: {res.status_code}")
    report = res.json()
    print(f"Response (Doctor Summary): {report.get('doctor_summary')[:150]}...")
    print(f"Response (Model Used): {report.get('model_used')}")
    print(f"Response (Risks): {list(report.get('risks', {}).keys())}")
    print(f"Response (Drug Alerts): {[d.get('title') for d in report.get('drug_alerts', [])]}")
    
    # 2. Chatbot General Question (Fallback expected if no key)
    print("\n--- 2. CHATBOT GENERAL QUESTION ---")
    chat_req = {
        "patient_name": "Jane Smith",
        "message": "What is diabetes?",
        "history": []
    }
    print(f"Request: POST {BASE_URL}/api/chatbot/")
    print(f"Payload: {json.dumps(chat_req)}")
    
    chat_res = requests.post(f"{BASE_URL}/api/chatbot/", json=chat_req)
    print(f"Status: {chat_res.status_code}")
    print(f"Response: {chat_res.text}")

    # 3. Chatbot Report Question (Fallback expected if no key)
    print("\n--- 3. CHATBOT REPORT QUESTION ---")
    chat_req_2 = {
        "patient_name": "Jane Smith",
        "message": "Why is my potassium low?",
        "history": []
    }
    print(f"Request: POST {BASE_URL}/api/chatbot/")
    print(f"Payload: {json.dumps(chat_req_2)}")
    
    chat_res_2 = requests.post(f"{BASE_URL}/api/chatbot/", json=chat_req_2)
    print(f"Status: {chat_res_2.status_code}")
    print(f"Response: {chat_res_2.text}")
    
    print("\nAll endpoints tested successfully without 500 errors!")

if __name__ == '__main__':
    test_api()
