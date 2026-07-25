import io
import json
import logging
from PIL import Image, ImageDraw, ImageFont

# Set up logging for the test
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("meditwin.test")

# Import the actual backend modules
from services.ocr_service import OCRParserService
from services.rule_engine import ClinicalRuleEngine
from services.llm_provider import llm_engine
from db.database import db_manager

def create_synthetic_image(text, filename):
    img = Image.new('RGB', (800, 600), color=(255, 255, 255))
    d = ImageDraw.Draw(img)
    # Use default font
    d.text((20, 20), text, fill=(0, 0, 0))
    img.save(filename)
    return filename

def run_pipeline_for_image(filepath):
    print(f"\n==================================================")
    print(f" PROCESSING: {filepath}")
    print(f"==================================================")

    with open(filepath, "rb") as f:
        file_bytes = f.read()

    # 1. OCR Stage
    ocr_text = OCRParserService.extract_text_from_file(file_bytes, filepath)
    print("\n--- [STAGE 1] RAW OCR TEXT ---")
    safe_ocr = ocr_text.encode('ascii', 'replace').decode('ascii')
    print(repr(safe_ocr)[:500] + "... (truncated due to length)")

    # 2. Structured Extraction Stage
    structured_data = OCRParserService.parse_structured_data(ocr_text)
    print("\n--- [STAGE 2] STRUCTURED EXTRACTION RESULT ---")
    print(json.dumps(structured_data, indent=2))

    # 3. Rule Engine Stage
    lab_values = structured_data.get("lab_values", {})
    age = structured_data.get("age", 50)
    medications = structured_data.get("medications", [])
    
    print("\n--- [STAGE 3] RULE ENGINE INPUT ---")
    print(json.dumps({"lab_values": lab_values, "age": age, "medications": medications}, indent=2))

    findings = ClinicalRuleEngine.evaluate_lab_values(lab_values)
    risks = ClinicalRuleEngine.calculate_risks(lab_values, age=age)
    
    print("--- [STAGE 3] RULE ENGINE OUTPUT (Fired Rules) ---")
    print(json.dumps(findings, indent=2))
    print("--- [STAGE 3] OVERALL RISK ---")
    print(json.dumps(risks, indent=2))

    # 4. LLM Stage (Skipped full generation for speed, just showing the input variables that WOULD go to the prompt)
    print("\n--- [STAGE 4] LLM INPUT DATA ---")
    print(f"Patient: {structured_data.get('patient_name')}, Age: {age}")
    print(f"Fired Rules Count: {len(findings)}")

    return structured_data, findings, risks, ocr_text

if __name__ == "__main__":
    # Create test images
    img1_text = "Patient Name: Alice Smith\nAge: 45\nGender: Female\nFasting Glucose: 110 mg/dL\nTotal Cholesterol: 190 mg/dL"
    img2_text = "Patient Name: Bob Jones\nAge: 60\nGender: Male\nFasting Glucose: 250 mg/dL\nTotal Cholesterol: 280 mg/dL"
    
    img1_path = "test_report1.png"
    img2_path = "test_report2.png"
    
    create_synthetic_image(img1_text, img1_path)
    create_synthetic_image(img2_text, img2_path)

    try:
        data1, findings1, risks1, ocr1 = run_pipeline_for_image(img1_path)
        data2, findings2, risks2, ocr2 = run_pipeline_for_image(img2_path)

        print("\n==================================================")
        print(" REGRESSION TEST ASSERTIONS")
        print("==================================================")
        
        if data1 == data2:
            print("[FAIL] Structured data dicts are IDENTICAL!")
        else:
            print("[PASS] Structured data dicts are different.")
            
        if ocr1 == ocr2:
            print("[FAIL] OCR texts are IDENTICAL! (This points to Stage 1)")
        else:
            print("[PASS] OCR texts are different.")

    finally:
        import os
        if os.path.exists(img1_path): os.remove(img1_path)
        if os.path.exists(img2_path): os.remove(img2_path)
