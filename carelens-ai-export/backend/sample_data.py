SAMPLE_REPORTS = [
    {
        "id": "sample_1",
        "title": "Diabetes & Electrolyte Panel (Hypokalemia Risk)",
        "patient_name": "John Doe",
        "age": 52,
        "gender": "Male",
        "diagnosis": "Type 2 Diabetes Mellitus, Essential Hypertension, Mild Hypokalemia",
        "medications": ["Metformin 500mg", "Furosemide 40mg"],
        "lab_values": {
            "glucose": 185.0,
            "cholesterol": 250.0,
            "potassium": 3.1,
            "creatinine": 1.1,
            "hba1c": 7.4,
            "hemoglobin": 14.2,
            "wbc": 7.8,
            "systolic_bp": 138,
            "diastolic_bp": 88
        },
        "raw_text": """CLINICAL LABORATORY REPORT
Hospital: St. Jude Medical Center
Date: 2026-07-22

PATIENT DEMOGRAPHICS:
Patient Name: John Doe
Age: 52 Years | Sex: Male
MRN: #9482019

DIAGNOSIS & HISTORY:
Type 2 Diabetes Mellitus, Essential Hypertension, Mild Hypokalemia

CURRENT MEDICATIONS:
Metformin 500mg BID, Furosemide 40mg Daily

SERUM BIOCHEMISTRY & PANELS:
- Fasting Blood Glucose: 185 mg/dL (High, Ref: 70 - 140 mg/dL)
- Total Cholesterol: 250 mg/dL (High, Ref: <240 mg/dL)
- Serum Potassium (K+): 3.1 mEq/L (Low, Ref: 3.5 - 5.1 mEq/L)
- Serum Creatinine: 1.1 mg/dL (Normal, Ref: 0.6 - 1.3 mg/dL)
- Hemoglobin A1c: 7.4 % (High, Ref: <5.7 %)
- Hemoglobin: 14.2 g/dL (Normal)
- White Blood Cell Count: 7.8 k/uL (Normal)
- Blood Pressure: 138 / 88 mmHg
"""
    },
    {
        "id": "sample_2",
        "title": "Cardiovascular Lipid & Hypertension Screening",
        "patient_name": "Sarah Jenkins",
        "age": 61,
        "gender": "Female",
        "diagnosis": "Severe Hyperlipidemia, Stage 2 Hypertension, Atherosclerotic Risk",
        "medications": ["Aspirin 81mg", "Lisinopril 20mg", "Atorvastatin 40mg"],
        "lab_values": {
            "glucose": 115.0,
            "cholesterol": 285.0,
            "potassium": 4.6,
            "creatinine": 0.95,
            "hba1c": 5.9,
            "triglycerides": 230.0,
            "hemoglobin": 13.5,
            "systolic_bp": 156,
            "diastolic_bp": 94
        },
        "raw_text": """CARDIAC SPECIALLY LABS
Date: 2026-07-20

Patient Name: Sarah Jenkins
Age: 61 Years | Gender: Female
Assessment: Severe Hyperlipidemia, Stage 2 Hypertension

Current Rx: Aspirin 81mg, Lisinopril 20mg, Atorvastatin 40mg

LAB RESULTS:
- Total Cholesterol: 285 mg/dL (High)
- Triglycerides: 230 mg/dL (High)
- Fasting Glucose: 115 mg/dL (Mildly Elevated)
- Serum Potassium: 4.6 mEq/L (Normal)
- Serum Creatinine: 0.95 mg/dL (Normal)
- Blood Pressure: 156/94 mmHg (Stage 2 Hypertension)
"""
    },
    {
        "id": "sample_3",
        "title": "Renal Impairment & Diabetic Nephropathy Panel",
        "patient_name": "Robert Chen",
        "age": 68,
        "gender": "Male",
        "diagnosis": "Uncontrolled Type 2 Diabetes, Stage 3 Chronic Kidney Disease",
        "medications": ["Metformin 1000mg", "Lisinopril 10mg", "Warfarin 5mg", "Aspirin 81mg"],
        "lab_values": {
            "glucose": 210.0,
            "cholesterol": 215.0,
            "potassium": 5.3,
            "creatinine": 1.85,
            "hba1c": 8.6,
            "hemoglobin": 11.1,
            "wbc": 11.8,
            "systolic_bp": 145,
            "diastolic_bp": 90
        },
        "raw_text": """NEPHROLOGY & METABOLIC REPORT
Date: 2026-07-18

Patient Name: Robert Chen
Age: 68 Years | Gender: Male
Impression: Uncontrolled Type 2 Diabetes, Stage 3 Chronic Kidney Disease

Current Medications: Metformin 1000mg, Lisinopril 10mg, Warfarin 5mg, Aspirin 81mg

RESULTS:
- Fasting Glucose: 210 mg/dL (High)
- HbA1c: 8.6 % (High)
- Serum Creatinine: 1.85 mg/dL (High - Impaired Kidney Function)
- Serum Potassium: 5.3 mEq/L (Elevated - Hyperkalemia)
- Hemoglobin: 11.1 g/dL (Low - Mild Anemia)
- White Blood Cells: 11.8 k/uL (Mildly Elevated)
- Blood Pressure: 145/90 mmHg
"""
    }
]
