from typing import Dict, Any, List, Tuple

class ClinicalRuleEngine:
    """Core deterministic rule engine for clinical evaluation, risk prediction, drug interaction checks, and follow-up generation."""

    # Reference Ranges & Rule IDs
    LAB_RANGES = {
        "glucose": {"min": 70, "max": 140, "unit": "mg/dL", "name": "Fasting Blood Glucose", "rule_high": "RULE_GLUCOSE_HIGH (>140 mg/dL)", "rule_low": "RULE_GLUCOSE_LOW (<70 mg/dL)"},
        "cholesterol": {"min": 125, "max": 240, "unit": "mg/dL", "name": "Total Cholesterol", "rule_high": "RULE_CHOLESTEROL_HIGH (>240 mg/dL)", "rule_low": "RULE_CHOLESTEROL_LOW (<125 mg/dL)"},
        "potassium": {"min": 3.5, "max": 5.1, "unit": "mEq/L", "name": "Serum Potassium", "rule_high": "RULE_POTASSIUM_HIGH (>5.1 mEq/L)", "rule_low": "RULE_POTASSIUM_LOW (<3.5 mEq/L)"},
        "hba1c": {"min": 4.0, "max": 5.7, "unit": "%", "name": "Hemoglobin A1c", "rule_high": "RULE_HBA1C_HIGH (>5.7%)", "rule_low": "RULE_HBA1C_LOW (<4.0%)"},
        "creatinine": {"min": 0.6, "max": 1.3, "unit": "mg/dL", "name": "Serum Creatinine", "rule_high": "RULE_CREATININE_HIGH (>1.3 mg/dL)", "rule_low": "RULE_CREATININE_LOW (<0.6 mg/dL)"},
        "hemoglobin": {"min": 12.0, "max": 17.5, "unit": "g/dL", "name": "Hemoglobin", "rule_high": "RULE_HEMOGLOBIN_HIGH (>17.5 g/dL)", "rule_low": "RULE_HEMOGLOBIN_LOW (<12.0 g/dL)"},
        "wbc": {"min": 4.5, "max": 11.0, "unit": "k/uL", "name": "White Blood Cells", "rule_high": "RULE_WBC_HIGH (>11.0 k/uL)", "rule_low": "RULE_WBC_LOW (<4.5 k/uL)"},
        "systolic_bp": {"min": 90, "max": 130, "unit": "mmHg", "name": "Systolic BP", "rule_high": "RULE_BP_SYS_HIGH (>130 mmHg)", "rule_low": "RULE_BP_SYS_LOW (<90 mmHg)"},
        "diastolic_bp": {"min": 60, "max": 85, "unit": "mmHg", "name": "Diastolic BP", "rule_high": "RULE_BP_DIA_HIGH (>85 mmHg)", "rule_low": "RULE_BP_DIA_LOW (<60 mmHg)"},
        "triglycerides": {"min": 50, "max": 150, "unit": "mg/dL", "name": "Triglycerides", "rule_high": "RULE_TRIGLYCERIDES_HIGH (>150 mg/dL)", "rule_low": "RULE_TRIGLYCERIDES_LOW (<50 mg/dL)"}
    }

    @classmethod
    def evaluate_lab_values(cls, lab_values: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Evaluates lab values against reference clinical rules and flags abnormal values."""
        findings = []

        for key, val in lab_values.items():
            k_lower = key.lower().replace(" ", "_")
            if k_lower in cls.LAB_RANGES and isinstance(val, (int, float)):
                ref = cls.LAB_RANGES[k_lower]
                status = "Normal"
                severity = "low"
                rule_fired = "RULE_WITHIN_NORMAL_LIMITS"
                message = f"{ref['name']} is within normal limits ({val} {ref['unit']})."

                if val > ref['max']:
                    status = "High"
                    severity = "high" if val > (ref['max'] * 1.25) else "medium"
                    rule_fired = ref["rule_high"]
                    if k_lower == "glucose":
                        message = f"Elevated Glucose ({val} mg/dL > 140 mg/dL): High risk for Hyperglycemia / Diabetes mellitus."
                    elif k_lower == "cholesterol":
                        message = f"High Total Cholesterol ({val} mg/dL > 240 mg/dL): Elevated Hyperlipidemia & Cardiovascular risk."
                    elif k_lower == "creatinine":
                        message = f"Elevated Creatinine ({val} mg/dL > 1.3 mg/dL): Indicates potential Impaired Renal Function."
                    elif k_lower == "hba1c":
                        message = f"Elevated HbA1c ({val}% > 5.7%): Consistent with Prediabetes/Diabetes."
                    elif k_lower == "wbc":
                        message = f"Leukocytosis ({val} k/uL > 11.0 k/uL): Indicates systemic infection or inflammatory response."
                    else:
                        message = f"High level of {ref['name']} ({val} {ref['unit']})."

                elif val < ref['min']:
                    status = "Low"
                    severity = "high" if val < (ref['min'] * 0.8) else "medium"
                    rule_fired = ref["rule_low"]
                    if k_lower == "potassium":
                        message = f"Hypokalemia Alert: Serum Potassium ({val} mEq/L < 3.5 mEq/L) increases cardiac arrhythmia risk."
                    elif k_lower == "hemoglobin":
                        message = f"Low Hemoglobin ({val} g/dL < 12.0 g/dL): Indicates Anemia."
                    else:
                        message = f"Low level of {ref['name']} ({val} {ref['unit']})."

                findings.append({
                    "parameter": ref["name"],
                    "key": k_lower,
                    "value": val,
                    "unit": ref["unit"],
                    "reference": f"{ref['min']} - {ref['max']}",
                    "status": status,
                    "severity": severity,
                    "rule_fired": rule_fired,
                    "message": message
                })

        return findings

    @classmethod
    def check_drug_interactions(cls, medications: List[str], lab_values: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Detects drug-lab and drug-drug interactions with explicit rule citations."""
        alerts = []
        meds_lower = [m.lower().strip() for m in medications]
        potassium = lab_values.get("potassium") or lab_values.get("Potassium")
        creatinine = lab_values.get("creatinine") or lab_values.get("Creatinine")

        # Rule 1: Furosemide + Low Potassium
        if any("furosemide" in m or "lasix" in m for m in meds_lower):
            if potassium is not None and potassium < 3.5:
                alerts.append({
                    "rule_id": "RULE_DRUG_FUROSEMIDE_HYPOKALEMIA",
                    "drug": "Furosemide",
                    "condition": "Hypokalemia (Low Potassium)",
                    "severity": "CRITICAL",
                    "title": "Critical Interaction: Furosemide & Hypokalemia",
                    "message": f"Furosemide is a loop diuretic that promotes renal potassium excretion. Administering Furosemide with a serum potassium of {potassium} mEq/L (< 3.5 mEq/L) can trigger severe muscle cramps and fatal ventricular dysrhythmias.",
                    "recommendation": "Consult physician for oral/IV potassium supplementation and close electrolyte monitoring."
                })

        # Rule 2: Metformin + Elevated Creatinine
        if any("metformin" in m or "glucophage" in m for m in meds_lower):
            if creatinine is not None and creatinine > 1.4:
                alerts.append({
                    "rule_id": "RULE_DRUG_METFORMIN_RENAL_IMPAIRMENT",
                    "drug": "Metformin",
                    "condition": "Renal Impairment",
                    "severity": "HIGH",
                    "title": "Renal Warning: Metformin Lactic Acidosis Risk",
                    "message": f"Metformin is cleared by the kidneys. Creatinine of {creatinine} mg/dL (>1.4 mg/dL) signals reduced eGFR, heightening risk of Lactic Acidosis.",
                    "recommendation": "Evaluate eGFR. Dosage reduction or transition to alternative glycemic agent recommended."
                })

        # Rule 3: Lisinopril + High Potassium
        if any("lisinopril" in m or "enalapril" in m or "ramipril" in m for m in meds_lower):
            if potassium is not None and potassium > 5.1:
                alerts.append({
                    "rule_id": "RULE_DRUG_ACEI_HYPERKALEMIA",
                    "drug": "ACE Inhibitor (Lisinopril)",
                    "condition": "Hyperkalemia",
                    "severity": "HIGH",
                    "title": "Hyperkalemia Alert with ACE Inhibitor",
                    "message": f"ACE inhibitors suppress aldosterone, raising serum potassium. Current K+ level is {potassium} mEq/L.",
                    "recommendation": "Hold ACE inhibitor and recheck serum potassium within 24 hours."
                })

        # Rule 4: Aspirin + Anticoagulant Interaction
        has_aspirin = any("aspirin" in m for m in meds_lower)
        has_anticoag = any(x in m for m in meds_lower for x in ["warfarin", "clopidogrel", "plavix", "apixaban", "eliquis"])
        if has_aspirin and has_anticoag:
            alerts.append({
                "rule_id": "RULE_DRUG_DUAL_BLEEDING_RISK",
                "drug": "Aspirin + Anticoagulant",
                "condition": "Polypharmacy Bleeding Risk",
                "severity": "HIGH",
                "title": "Major Interaction: Dual Antiplatelet / Anticoagulant Therapy",
                "message": "Concomitant use of Aspirin with Blood Thinners significantly elevates risk of severe gastrointestinal hemorrhage.",
                "recommendation": "Co-prescribe gastroprotective agents (PPI) and assess GI bleeding risk."
            })

        return alerts

    @classmethod
    def calculate_risks(cls, findings: List[Dict[str, Any]], drug_alerts: List[Dict[str, Any]], age: int = 50) -> Dict[str, Any]:
        """Calculates Diabetes, Heart, and Kidney risk percentages and categories from real fired rules."""
        dia_score = 10
        heart_score = 10
        kidney_score = 10

        dia_factors = set()
        heart_factors = set()
        kidney_factors = set()

        # Process lab findings
        for f in findings:
            sev = f.get("severity", "low")
            param = f.get("parameter", "")
            k = f.get("key", "")

            is_dia = k in ["glucose", "hba1c"]
            is_heart = k in ["cholesterol", "triglycerides", "systolic_bp", "diastolic_bp", "potassium"]
            is_kidney = k in ["creatinine", "glucose", "systolic_bp"]

            bump = 25 if sev == "high" else (10 if sev == "medium" else 0)

            if is_dia and bump > 0:
                dia_score += bump
                dia_factors.add(param)
            if is_heart and bump > 0:
                heart_score += bump
                heart_factors.add(param)
            if is_kidney and bump > 0:
                kidney_score += bump
                kidney_factors.add(param)

        # Process drug interactions
        for alert in drug_alerts:
            sev = alert.get("severity", "")
            title = alert.get("title", "Drug Interaction")
            bump = 25 if sev in ["CRITICAL", "HIGH"] else 10
            
            # Furosemide + Hypokalemia is a critical heart risk
            if "Furosemide" in title or "ACE" in title or "Bleeding" in title:
                heart_score += bump
                heart_factors.add("Drug Interaction")
            if "Metformin" in title:
                kidney_score += bump
                kidney_factors.add("Drug Interaction")

        if age > 50:
            heart_score += 10

        dia_score = min(dia_score, 95)
        heart_score = min(heart_score, 95)
        kidney_score = min(kidney_score, 95)

        def get_level(score):
            if score >= 60: return "High"
            if score >= 35: return "Medium"
            return "Low"

        return {
            "diabetes_risk": {"score": dia_score, "level": get_level(dia_score), "factors": list(dia_factors) if dia_factors else ["None"]},
            "heart_risk": {"score": heart_score, "level": get_level(heart_score), "factors": list(heart_factors) if heart_factors else ["None"]},
            "kidney_risk": {"score": kidney_score, "level": get_level(kidney_score), "factors": list(kidney_factors) if kidney_factors else ["None"]}
        }

    @classmethod
    def generate_followup_reminders(cls, lab_values: Dict[str, Any], risks: Dict[str, Any], findings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Generates dynamic follow-up clinical reminders."""
        reminders = []
        glucose = lab_values.get("glucose", 0)
        cholesterol = lab_values.get("cholesterol", 0)
        potassium = lab_values.get("potassium", 4.0)
        creatinine = lab_values.get("creatinine", 0.9)

        if glucose > 140 or risks["diabetes_risk"]["level"] in ["High", "Medium"]:
            reminders.append({
                "type": "Diabetes Protocol",
                "title": "HbA1c & Fasting Glucose Screening",
                "frequency": "Every 3 months",
                "urgent": glucose > 180,
                "description": "Schedule a follow-up HbA1c test in 90 days to evaluate long-term glycemic trends."
            })

        if cholesterol > 240 or risks["heart_risk"]["level"] == "High":
            reminders.append({
                "type": "Cardiac Care",
                "title": "Cardiology Follow-Up & Fasting Lipid Panel",
                "frequency": "Within 4 weeks",
                "urgent": cholesterol > 250,
                "description": "Consult cardiologist for comprehensive cardiovascular risk management and lipid control."
            })

        if potassium < 3.5 or potassium > 5.1:
            reminders.append({
                "type": "Electrolyte Monitoring",
                "title": "Repeat Serum Electrolyte Panel",
                "frequency": "Within 48 - 72 hours",
                "urgent": True,
                "description": "Repeat blood test to confirm serum potassium normalization following dietary/medication adjustment."
            })

        if creatinine > 1.3 or risks["kidney_risk"]["level"] in ["High", "Medium"]:
            reminders.append({
                "type": "Renal Health",
                "title": "Renal Function & eGFR Evaluation",
                "frequency": "Within 30 days",
                "urgent": creatinine > 1.5,
                "description": "Re-evaluate serum creatinine, eGFR, and urinary albumin-to-creatinine ratio."
            })

        if not reminders:
            reminders.append({
                "type": "Routine Maintenance",
                "title": "Annual Comprehensive Physical Exam",
                "frequency": "In 12 months",
                "urgent": False,
                "description": "Continue healthy lifestyle habits and complete standard annual wellness lab screening."
            })

        return reminders
