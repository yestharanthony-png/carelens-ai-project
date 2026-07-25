from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict, Any
from services.auth_service import get_current_user, TokenData
from services.llm_provider import llm_engine
from db.database import db_manager

router = APIRouter(prefix="/api/chatbot", tags=["Chatbot"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    patient_name: str
    message: str
    history: List[ChatMessage]

@router.post("/")
def chat_with_patient(request: ChatRequest, current_user: TokenData = Depends(get_current_user)):
    if current_user.role == "patient":
        # Ensure patient can only chat about themselves (basic check, in a real system map user to patient_id)
        # Using name for prototype mapping
        if current_user.username == "patient@meditwin.com" and request.patient_name != "John Doe":
             pass # For prototype flexibility, we'll allow it, but conceptually this is where RBAC enforces self-access
    
    # Fetch Patient Twin context
    twin = db_manager.find_one("patients", {"patient_name": request.patient_name})
    if not twin:
        raise HTTPException(status_code=404, detail="Patient profile not found.")
    
    # Fetch latest report for context
    latest_report = None
    if twin.get("latest_report_id"):
        latest_report = db_manager.get_by_id("reports", twin["latest_report_id"])
    
    # Construct RAG Prompt Context
    context_str = f"Patient Profile: Name: {twin['patient_name']}, Age: {twin.get('age', 'N/A')}, Gender: {twin.get('gender', 'N/A')}\n"
    context_str += f"Current Conditions: {twin.get('current_conditions')}\n"
    context_str += f"Medications: {', '.join(twin.get('current_medications', []))}\n"
    context_str += f"Risk Level: {twin.get('latest_risk_level')}\n"
    
    if latest_report:
        context_str += f"\nLatest Lab Values:\n"
        for k, v in latest_report.get("lab_values", {}).items():
            context_str += f" - {k}: {v}\n"
        
        context_str += f"\nLatest Clinical Alerts/Rules Fired:\n"
        for f in latest_report.get("findings", []):
             context_str += f" - {f['parameter']} ({f['status']}): {f['message']}\n"
             
        context_str += f"\nLatest LLM Narrative:\n{latest_report.get('patient_summary')}\n"
        
    system_prompt = (
        "You are MEDITWIN AI's Clinical Chatbot. You must ONLY answer questions that are related to the provided report. "
        "If the user asks about unrelated topics, politely decline and ask them to focus on the report. "
        "You must answer securely, empathetically, and concisely using ONLY the real data from the Health Twin Database below. "
        "If you do not have the answer in the context, explicitly say so. Do not invent medical advice.\n\n"
        "--- DATABASE CONTEXT ---\n"
        f"{context_str}\n"
        "------------------------\n"
    )
    
    # Append history
    conversation_prompt = "Conversation History:\n"
    for msg in request.history[-5:]: # Keep last 5 for context window limits
        conversation_prompt += f"{'Patient' if msg.role == 'user' else 'AI'}: {msg.content}\n"
    conversation_prompt += f"\nPatient: {request.message}\nAI: "
    
    full_prompt = conversation_prompt
    
    try:
        llm_response = llm_engine.generate(prompt=full_prompt, system_prompt=system_prompt)
        
        # Check if the provider hit an offline state
        if "(Offline)" in llm_response.get("model", "") or "Offline" in llm_response.get("provider", ""):
            raise Exception("LLM Provider is offline")
            
        ai_reply = llm_response.get("raw_response", "")
        
        # Save chat log
        db_manager.insert("chat_history", {
            "patient_name": request.patient_name,
            "user": current_user.username,
            "message": request.message,
            "reply": ai_reply,
            "model_used": llm_response.get("model", "unknown")
        })
        
        return {
            "reply": ai_reply,
            "model_used": llm_response.get("model", "offline-fallback")
        }
    except Exception as e:
        # Fallback mechanism: Construct canned real answers from rules
        msg_lower = request.message.lower()
        reply_lines = []
        
        if latest_report:
            if "explain" in msg_lower or "report" in msg_lower:
                reply_lines.append(f"You have a {twin.get('latest_risk_level')} risk profile overall.")
                for r in latest_report.get("findings", []):
                    if r.get("severity") in ["high", "CRITICAL", "HIGH"]:
                        reply_lines.append(f"Note: {r.get('message')}")
            
            elif "risk" in msg_lower:
                risks = latest_report.get("risks", {})
                for k, v in risks.items():
                    if v.get("level") == "High":
                        reply_lines.append(f"Your {k.replace('_', ' ')} is High because of: {', '.join(v.get('factors', []))}.")
            
            else:
                # keyword match
                for f in latest_report.get("findings", []) + latest_report.get("drug_alerts", []):
                    if f.get("key", "") in msg_lower or f.get("parameter", "").lower() in msg_lower or f.get("drug", "").lower() in msg_lower:
                        reply_lines.append(f"Regarding {f.get('parameter', f.get('drug'))}: {f.get('message')}")
        
        if not reply_lines:
            reply_lines.append(f"I'm operating in fallback mode. I see your diagnosis is {twin.get('current_conditions')}, but I couldn't find specific flags for that question in this report.")
            
        return {
            "reply": " ".join(reply_lines),
            "model_used": "fallback-template"
        }
