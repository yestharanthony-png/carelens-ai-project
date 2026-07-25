import requests
import fitz
import os
import json

base_url = "http://localhost:8080/api"

def main():
    pdf_path = 'temp_report_network_test.pdf'
    
    # 1. Generate the synthetic PDF
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 50), 'Patient Name: Real Upload Test\nAge: 65\nGender: Male\nFasting Glucose: 185 mg/dL\nTotal Cholesterol: 250 mg/dL\nSerum Potassium: 3.1 mEq/L\nCurrent Medications: Furosemide 40mg\nDiagnosis: Hypertension')
    doc.save(pdf_path)
    
    try:
        # A. Upload the report to the real endpoint
        print(f"\n--- 1. UPLOADING REPORT TO {base_url}/reports/analyze ---")
        with open(pdf_path, 'rb') as f:
            files = {'file': (pdf_path, f, 'application/pdf')}
            res = requests.post(f"{base_url}/reports/analyze", files=files)
            
        print(f"Status Code: {res.status_code}")
        response_data = res.json()
        print(f"Response Body (Risks): {json.dumps(response_data.get('risks'), indent=2)}")
        print(f"Response Body (Patient Name): {response_data.get('patient_name')}")
        
        # B. Test the Chatbot panel
        print(f"\n--- 2. CHATBOT PANEL TEST ---")
        chat_payload = {
            "patient_name": "Real Upload Test",
            "message": "why is my risk high",
            "history": []
        }
        print(f"Sending to {base_url}/chatbot/ ...")
        
        # We need a token since the chatbot endpoint is protected by JWT Auth
        # Wait, the chatbot endpoint uses Dependency auth. We can login first.
        login_res = requests.post(f"{base_url}/auth/login", json={"username": "doctor@meditwin.com", "password": "password123"})
        token = login_res.json().get("access_token")
        
        headers = {"Authorization": f"Bearer {token}"}
        chat_res = requests.post(f"{base_url}/chatbot/", json=chat_payload, headers=headers)
        
        print(f"Chatbot Status Code: {chat_res.status_code}")
        print(f"Chatbot Reply: {chat_res.json().get('reply')}")
        print(f"Chatbot Model Used: {chat_res.json().get('model_used')}")
        
    except Exception as e:
        print(f"Request failed: {e}")
    finally:
        if os.path.exists(pdf_path):
            os.remove(pdf_path)

if __name__ == '__main__':
    main()
