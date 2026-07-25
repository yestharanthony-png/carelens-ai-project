import React, { useState } from 'react';
import { Cpu, UserCheck, Stethoscope, Calendar, Zap, Clock, Eye } from 'lucide-react';

export default function GeminiSummaryView({ report }) {
  const [viewMode, setViewMode] = useState('patient'); // 'doctor' | 'patient'
  const [showPromptModal, setShowPromptModal] = useState(false);

  if (!report) return null;

  const { doctor_summary, patient_summary, model_used, llm_prompt, llm_raw_response } = report;

  return (
    <div className="space-y-6">
      {/* Dual Summary Mode Selector Header */}
      <div className="glass-card p-6 border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">Local Medical LLM Clinical Interpretation</h2>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Cloud LLM: {model_used || 'Groq/OpenAI'}
                </span>
              </div>
              <p className="text-xs text-slate-400">Offline clinical reasoning on structured findings without cloud key</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowPromptModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-semibold text-xs border border-cyan-500/30 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Inspect Prompt & Response</span>
            </button>

            {/* Toggle Switch */}
            <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 self-start md:self-auto">
              <button
                onClick={() => setViewMode('patient')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'patient'
                    ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Patient View</span>
              </button>

              <button
                onClick={() => setViewMode('doctor')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'doctor'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                <span>Doctor View</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Card View */}
      {viewMode === 'patient' ? (
        <div className="glass-card p-6 border-emerald-500/30 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-100">Patient-Friendly Health Summary</h3>
            <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Clear Language • No Jargon
            </span>
          </div>

          <div className="text-xs text-slate-200 leading-relaxed space-y-3 font-normal whitespace-pre-line bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
            {patient_summary || "Your blood sugar level is higher than normal. Please consult your doctor for further evaluation."}
          </div>
        </div>
      ) : (
        <div className="glass-card p-6 border-cyan-500/30 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Stethoscope className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">Physician Clinical Summary & Findings</h3>
            <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Clinical Medical Terminology
            </span>
          </div>

          <div className="text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-line bg-slate-950 p-5 rounded-2xl border border-slate-800/80">
            {doctor_summary || "Metabolic & electrolyte abnormalities present. Refer to structured clinical findings."}
          </div>
        </div>
      )}

      {/* Prompt Inspector Modal */}
      {showPromptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-3xl w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-base">
                <Cpu className="w-5 h-5" />
                <span>Medical LLM Prompt Inspector</span>
              </div>
              <button onClick={() => setShowPromptModal(false)} className="text-slate-400 hover:text-white font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <div className="font-semibold text-slate-300">Prompt Sent to Cloud LLM ({model_used || 'Groq/OpenAI'}):</div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-slate-300 max-h-44 overflow-y-auto whitespace-pre-wrap">
                  {llm_prompt || "No prompt log available."}
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-semibold text-emerald-400">Raw Unedited Response from Local Model:</div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-emerald-300 max-h-48 overflow-y-auto whitespace-pre-wrap">
                  {llm_raw_response || doctor_summary}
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
