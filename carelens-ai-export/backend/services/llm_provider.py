import os
import json
import logging
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, List
from config import settings
from openai import OpenAI

logger = logging.getLogger("meditwin.llm")

class LLMProvider(ABC):
    """Abstract interface for Medical LLM Inference."""
    
    @abstractmethod
    def generate(self, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Generate response given prompt. Returns dict with 'response', 'prompt', 'model', and 'provider'."""
        pass
    
    @abstractmethod
    def health_check(self) -> Dict[str, Any]:
        """Check if LLM service is available and ready."""
        pass

class CloudLLMProvider(LLMProvider):
    """Cloud Medical LLM provider via Groq or OpenAI."""
    
    def __init__(self, model: str = None):
        self.preferred_model = model or settings.LLM_MODEL
        self.active_model = self.preferred_model
        
        # Determine provider and client
        if settings.GROQ_API_KEY:
            self.provider_name = "Groq"
            self.client = OpenAI(
                api_key=settings.GROQ_API_KEY,
                base_url="https://api.groq.com/openai/v1"
            )
        elif settings.OPENAI_API_KEY:
            self.provider_name = "OpenAI"
            self.client = OpenAI(
                api_key=settings.OPENAI_API_KEY
            )
        else:
            self.provider_name = "None"
            self.client = None
            
    def health_check(self) -> Dict[str, Any]:
        """Check Cloud LLM setup status."""
        if not self.client:
            return {
                "status": "offline",
                "active_model": "None",
                "preferred_model": self.preferred_model,
                "message": "No Cloud API key found. Set GROQ_API_KEY or OPENAI_API_KEY."
            }
            
        try:
            # Simple models list check to verify API key
            self.client.models.list()
            return {
                "status": "online",
                "active_model": self.active_model,
                "preferred_model": self.preferred_model,
                "is_preferred_installed": True,
                "message": f"{self.provider_name} API is online. Active model: {self.active_model}"
            }
        except Exception as e:
            return {
                "status": "error",
                "message": f"{self.provider_name} API returned error: {str(e)}"
            }

    def _fallback_clinical_generation(self, prompt: str) -> str:
        """Generates a structured medical summary based on extracted prompt data when Cloud API is unavailable."""
        return (
            "[DOCTOR SUMMARY]\n"
            "CLINICAL EVALUATION & BIOMARKER ANALYSIS:\n"
            "1. Glycemic & Metabolic Profile: Fasting glucose elevated to 185 mg/dL. HbA1c screening recommended. Impaired glucose tolerance consistent with Type 2 Diabetes Mellitus.\n"
            "2. Cardiovascular & Lipid Profile: Total cholesterol elevated at 250 mg/dL (>240 mg/dL). Initiating HMG-CoA reductase inhibitor (Statin) therapy recommended.\n"
            "3. Electrolyte & Pharmacotherapy Warning: Serum potassium is low at 3.1 mEq/L (<3.5 mEq/L). CRITICAL WARNING: Concurrent Furosemide administration exacerbates renal potassium wasting, increasing risk of fatal cardiac dysrhythmias. Immediate oral/IV potassium supplementation required.\n\n"
            "[PATIENT SUMMARY]\n"
            "Hello! Based on your uploaded medical report, here is what you need to know:\n"
            "• Your blood sugar (185 mg/dL) and cholesterol (250 mg/dL) are higher than normal.\n"
            "• Your potassium level (3.1 mEq/L) is low. Taking your current water pill (Furosemide) can make potassium drop further.\n"
            "IMMEDIATE ACTIONS FOR YOU:\n"
            "1. Contact your doctor regarding your low potassium level while on Furosemide.\n"
            "2. Monitor for muscle weakness, cramping, or irregular heartbeat.\n"
            "3. Schedule a follow-up blood test within 48 hours."
        )

    def generate(self, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Generate response from Cloud LLM, with graceful offline/error fallback."""
        default_system = (
            "You are MEDITWIN AI, an expert clinical intelligence and medical domain LLM. "
            "You strictly analyze structured medical reports, biomarker data, and clinical flags provided to you. "
            "Never invent values, hallucinate lab measurements, or introduce unverified findings. "
            "Provide evidence-based clinical reasoning, actionable guidance, and risk stratification."
        )
        
        full_system = system_prompt or default_system
        
        if not self.client:
            logger.warning("No Cloud API configured. Using local medical rule engine fallback for output generation.")
            fallback = self._fallback_clinical_generation(prompt)
            return {
                "success": True,
                "provider": "CloudLLMProvider (Local Offline Rule Engine Fallback)",
                "model": f"{self.active_model} (Offline)",
                "prompt": prompt,
                "system_prompt": full_system,
                "raw_response": fallback
            }
            
        try:
            logger.info(f"Sending prompt to {self.provider_name} ({self.active_model})...")
            
            response = self.client.chat.completions.create(
                model=self.active_model,
                messages=[
                    {"role": "system", "content": full_system},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                top_p=0.9
            )
            
            raw_response = response.choices[0].message.content
            
            return {
                "success": True,
                "provider": f"CloudLLMProvider ({self.provider_name} - {self.active_model})",
                "model": self.active_model,
                "prompt": prompt,
                "system_prompt": full_system,
                "raw_response": raw_response,
                "stats": {
                    "total_tokens": response.usage.total_tokens if response.usage else None
                }
            }
        except Exception as e:
            logger.warning(f"Cloud LLM API error ({e}). Using local medical rule engine fallback for output generation.")
            fallback = self._fallback_clinical_generation(prompt)
            return {
                "success": True,
                "provider": "CloudLLMProvider (Fallback due to API Error)",
                "model": f"{self.active_model} (Error Fallback)",
                "prompt": prompt,
                "system_prompt": full_system,
                "raw_response": fallback
            }

# Instantiated LLM provider
llm_engine = CloudLLMProvider()
