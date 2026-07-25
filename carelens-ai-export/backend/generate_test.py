import sys
import json
import fitz
import os

# Ensure backend modules can be imported
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from services.ocr_service import OCRParserService
from services.rule_engine import ClinicalRuleEngine

def main():
    pdf_path = 'test_hospital_report.pdf'
    
    # 1. Generate the synthetic PDF
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 50), 'Patient Name: Test Case\nAge: 65\nGender: Male\nFasting Glucose: 185 mg/dL\nTotal Cholesterol: 250 mg/dL\nSerum Potassium: 3.1 mEq/L\nCurrent Medications: Furosemide 40mg\nDiagnosis: Hypertension')
    doc.save(pdf_path)
    print(f"Generated {pdf_path}")
    
    try:
        # Read the generated PDF
        with open(pdf_path, 'rb') as f:
            pdf_bytes = f.read()
            
        print("--- [STAGE 1] RAW EXTRACTED TEXT ---")
        extracted_text = OCRParserService.extract_text_from_file(pdf_bytes, pdf_path)
        print(repr(extracted_text))
        
        print("\n--- [STAGE 2] STRUCTURED VALUES ---")
        parsed_data = OCRParserService.parse_structured_data(extracted_text)
        print(json.dumps(parsed_data, indent=2))
        
        print("\n--- [STAGE 3] FIRED RULES ---")
        findings = ClinicalRuleEngine.evaluate_lab_values(parsed_data.get("lab_values", {}))
        drug_alerts = ClinicalRuleEngine.check_drug_interactions(parsed_data.get("medications", []), parsed_data.get("lab_values", {}))
        print(json.dumps(findings, indent=2))
        print("\n--- DRUG ALERTS ---")
        print(json.dumps(drug_alerts, indent=2))
        
        print("\n--- [STAGE 4] RISK PERCENTAGES ---")
        risks = ClinicalRuleEngine.calculate_risks(findings, drug_alerts, age=parsed_data.get("age", 50))
        print(json.dumps(risks, indent=2))
        
    finally:
        if os.path.exists(pdf_path):
            os.remove(pdf_path)

if __name__ == '__main__':
    main()
