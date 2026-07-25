import React, { useState } from 'react';
import { 
  FileText, Image as ImageIcon, Binary, ShieldAlert, Cpu, 
  CheckCircle2, ChevronDown, ChevronRight, Eye, AlertCircle, RefreshCw, ThumbsUp, ThumbsDown
} from 'lucide-react';
import axios from 'axios';

export default function PipelineStepper({ report, onUpdateReport }) {
  const [expandedStep, setExpandedStep] = useState(3); // Default expand Stage 4 LLM Prompt/Response
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [hitlState, setHitlState] = useState(report?.hitl_decisions || []);

  React.useEffect(() => {
    setHitlState(report?.hitl_decisions || []);
  }, [report]);

  if (!report) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center text-slate-400 text-sm">
        Upload a medical report image to initiate the real 6-stage pipeline evaluation.
      </div>
    );
  }

  const handleHitlDecision = (parameter, status, reason = "") => {
    const updated = (hitlState || []).filter(d => d?.parameter !== parameter);
    updated.push({ parameter, status, reason });
    setHitlState(updated);
  };

  const submitHitlReview = async () => {
    try {
      const res = await axios.post(`/api/reports/${report.report_id}/hitl-review`, {
        findings_decisions: hitlState
      });
      if (onUpdateReport) {
        onUpdateReport(res.data.report);
      }
    } catch (e) {
      console.error("HITL review submit failed", e);
    }
  };

  const stages = [
    {
      id: 1,
      title: "Stage 1: Preprocessing & Real OCR",
      subtitle: "Tesseract OCR & Image Enhancement",
      icon: ImageIcon,
      status: "complete",
      content: (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between text-slate-400 font-mono">
            <span>Preprocessor: Grayscale + Contrast Boost + Sharpness</span>
            <span className="text-emerald-400 font-bold">100% Extracted</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 max-h-48 overflow-y-auto whitespace-pre-wrap">
            {report.raw_ocr_text || "No raw text extracted."}
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "Stage 2: Structured Entity Extraction",
      subtitle: "Biomarker, Patient & Medication JSON Parsing",
      icon: Binary,
      status: "complete",
      content: (
        <div className="space-y-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 max-h-48 overflow-y-auto">
            <pre>{JSON.stringify({
              patient_name: report.patient_name,
              age: report.age,
              gender: report.gender,
              diagnosis: report.diagnosis,
              medications: report.medications,
              lab_values: report.lab_values
            }, null, 2)}</pre>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: "Stage 3: Clinical Rule & Drug Interaction Engine",
      subtitle: "Deterministic Biomarker Threshold & Drug Safety Rules",
      icon: ShieldAlert,
      status: "complete",
      content: (
        <div className="space-y-3 text-xs">
          <div className="font-semibold text-slate-300">Fired Threshold Rules & Citations:</div>
          <div className="space-y-2">
            {(report.findings || []).map((f, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">{f.parameter}: <span className="text-cyan-400">{f.value} {f.unit}</span></div>
                  <div className="text-[11px] text-slate-400">{f.message}</div>
                </div>
                <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 font-mono text-[10px] border border-rose-500/30">
                  {f.rule_fired || "RULE_EVALUATED"}
                </span>
              </div>
            ))}
          </div>
          {report.drug_alerts?.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="font-semibold text-rose-400">Drug Interaction Warnings:</div>
              {(report.drug_alerts || []).map((alert, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200">
                  <div className="font-bold flex items-center justify-between">
                    <span>{alert.title}</span>
                    <span className="font-mono text-[10px] text-rose-400">{alert.rule_id}</span>
                  </div>
                  <div className="text-[11px] text-rose-300/80 mt-1">{alert.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    },
    {
      id: 4,
      title: "Stage 4: Local Offline Medical LLM Reasoning",
      subtitle: `Cloud LLM Runtime (${report.model_used || 'Groq/OpenAI'})`,
      icon: Cpu,
      status: "complete",
      content: (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-mono">Model Active: <span className="text-cyan-400 font-bold">{report.model_used || 'biomistral'}</span></span>
            <button
              onClick={() => setShowPromptModal(true)}
              className="px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-semibold border border-cyan-500/30 flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect Prompt & Raw Output</span>
            </button>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[11px] max-h-40 overflow-y-auto whitespace-pre-wrap">
            {report.doctor_summary}
          </div>
        </div>
      )
    },
    {
      id: 5,
      title: "Stage 5: Human-In-The-Loop (HITL) Verification Gate",
      subtitle: report.hitl_status === 'APPROVED' ? "Clinician Verification Complete" : "Pending Review - Required to unlock final report export",
      icon: CheckCircle2,
      status: report.hitl_status === 'APPROVED' ? "complete" : "active",
      content: (
        <div className="space-y-3 text-xs">
          <div className="text-slate-300 font-semibold">Verify & Decide Each Finding:</div>
          <div className="space-y-2">
            {(report.findings || []).map((finding, idx) => {
              const decision = (hitlState || []).find(d => d?.parameter === finding?.parameter)?.status || 'pending';
              return (
                <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-200">{finding.parameter}</span>: <span className="text-cyan-400">{finding.value} {finding.unit}</span>
                    <span className="ml-2 text-[10px] text-slate-400 font-mono">({finding.rule_fired})</span>
                  </div>
                  <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleHitlDecision(finding.parameter, 'accepted')}
                        className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 text-[11px] cursor-pointer transition-all ${
                          decision === 'accepted'
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" /> Accept
                      </button>
                      <button
                        onClick={() => handleHitlDecision(finding.parameter, 'edited')}
                        className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 text-[11px] cursor-pointer transition-all ${
                          decision === 'edited'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleHitlDecision(finding.parameter, 'rejected')}
                        className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1 text-[11px] cursor-pointer transition-all ${
                          decision === 'rejected'
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" /> Reject
                      </button>
                    </div>
                    {(decision === 'rejected' || decision === 'edited') && (
                      <input
                        type="text"
                        placeholder={decision === 'edited' ? "Enter corrected value..." : "Reason for rejection..."}
                        className="w-full sm:w-64 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 outline-none focus:border-cyan-500"
                        value={(hitlState || []).find(d => d?.parameter === finding?.parameter)?.reason || ""}
                        onChange={(e) => handleHitlDecision(finding.parameter, decision, e.target.value)}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={submitHitlReview}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              Confirm HITL Approval & Unlock Export
            </button>
          </div>
        </div>
      )
    },
    {
      id: 6,
      title: "Stage 6: Final Doctor & Patient Summary Export",
      subtitle: "Gated PDF/HTML Report Generation",
      icon: FileText,
      status: report.hitl_status === 'APPROVED' ? "complete" : "locked",
      content: (
        <div className="space-y-3 text-xs">
          {report.hitl_status === 'APPROVED' ? (
            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-300 space-y-2">
              <div className="font-bold flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Report Verified & Ready for Export</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Doctor and Patient clinical summaries have been validated by human-in-the-loop review and saved to persistent SQLite database.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-300 space-y-2">
              <div className="font-bold flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Gated: Clinician Review Required</span>
              </div>
              <p className="text-[11px] text-slate-300">
                You cannot export the final summary report until all findings are explicitly Accepted or Rejected in Stage 5.
              </p>
            </div>
          )}
        </div>
      )
    }
  ];



  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <span>6-Stage Real Pipeline Stepper</span>
            <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              End-to-End Execution
            </span>
          </h3>
          <p className="text-xs text-slate-400">Click any completed stage to inspect real raw data and LLM reasoning</p>
        </div>
      </div>

      {/* Stepper Timeline */}
      <div className="space-y-3">
        {stages.map((stage) => {
          const Icon = stage.icon;
          const isExpanded = expandedStep === stage.id;
          return (
            <div
              key={stage.id}
              className={`rounded-xl border transition-all ${
                isExpanded
                  ? 'bg-slate-900/90 border-cyan-500/40 shadow-lg shadow-cyan-500/5'
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div
                onClick={() => setExpandedStep(isExpanded ? null : stage.id)}
                className="p-4 flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    stage.status === 'complete'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : stage.status === 'active'
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                      <span>{stage.title}</span>
                      {stage.status === 'complete' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline" />
                      )}
                    </h4>
                    <p className="text-[11px] text-slate-400">{stage.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-[10px] font-mono rounded ${
                    stage.status === 'complete'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : stage.status === 'active'
                      ? 'bg-cyan-500/10 text-cyan-400'
                      : 'bg-slate-800 text-slate-500'
                  }`}>
                    {stage.status.toUpperCase()}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-800/80">
                  {stage.content}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Prompt Inspector Modal */}
      {showPromptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-3xl w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-base">
                <Cpu className="w-5 h-5" />
                <span>Medical LLM Prompt & Raw Output Inspector</span>
              </div>
              <button onClick={() => setShowPromptModal(false)} className="text-slate-400 hover:text-white font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <div className="font-semibold text-slate-300">Prompt Sent to Local Model ({report.model_used || 'biomistral'}):</div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 max-h-44 overflow-y-auto whitespace-pre-wrap">
                  {report.llm_prompt || "No prompt record available."}
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-semibold text-emerald-400">Raw Model Response:</div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-emerald-300 max-h-48 overflow-y-auto whitespace-pre-wrap">
                  {report.llm_raw_response || report.doctor_summary}
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowPromptModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
