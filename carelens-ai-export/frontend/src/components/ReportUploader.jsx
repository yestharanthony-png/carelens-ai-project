import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Play, Sparkles, Image as ImageIcon } from 'lucide-react';

export default function ReportUploader({ onAnalyzeReport, onAnalyzeSample, isLoading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile && !rawText.trim()) return;
    onAnalyzeReport({ file: selectedFile, text: rawText });
  };

  return (
    <div className="space-y-6">
      {/* Quick Sample Selector Bar */}
      <div className="glass-card p-5 border-cyan-500/20 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-200">Instant Demo: Load Pre-configured Hackathon Reports</h3>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Click any sample below to evaluate clinical rules, drug interactions, risk scores, and Gemini GenAI summaries instantly.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => onAnalyzeSample('sample_1')}
            disabled={isLoading}
            className="flex flex-col text-left p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-cyan-400 group-hover:text-cyan-300">Sample 1: John Doe</span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                CRITICAL ALERT
              </span>
            </div>
            <span className="text-[11px] text-slate-300 font-medium">Diabetes & Low K+ Alert</span>
            <span className="text-[10px] text-slate-400 mt-1">Glucose 185 • Cholesterol 250 • Potassium 3.1 • Furosemide</span>
          </button>

          <button
            onClick={() => onAnalyzeSample('sample_2')}
            disabled={isLoading}
            className="flex flex-col text-left p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-cyan-400 group-hover:text-cyan-300">Sample 2: Sarah Jenkins</span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                CARDIAC RISK
              </span>
            </div>
            <span className="text-[11px] text-slate-300 font-medium">Cardiovascular Lipid Panel</span>
            <span className="text-[10px] text-slate-400 mt-1">Cholesterol 285 • BP 156/94 • Aspirin + Lisinopril</span>
          </button>

          <button
            onClick={() => onAnalyzeSample('sample_3')}
            disabled={isLoading}
            className="flex flex-col text-left p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-cyan-400 group-hover:text-cyan-300">Sample 3: Robert Chen</span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                RENAL & CKD
              </span>
            </div>
            <span className="text-[11px] text-slate-300 font-medium">Diabetic Nephropathy Panel</span>
            <span className="text-[10px] text-slate-400 mt-1">Creatinine 1.85 • HbA1c 8.6% • Warfarin + Metformin</span>
          </button>
        </div>
      </div>

      {/* Upload PDF / Image File Drag-and-Drop Area */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`glass-card p-8 border-2 border-dashed text-center transition-all flex flex-col items-center justify-center min-h-[220px] ${
            dragActive
              ? 'border-cyan-400 bg-cyan-950/20 scale-[1.01]'
              : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/40'
          }`}
        >
          <input
            id="file-upload-input"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center border border-slate-700 mb-3 shadow-inner">
            <UploadCloud className="w-7 h-7 text-cyan-400 animate-bounce" />
          </div>

          <h4 className="text-sm font-bold text-slate-200 mb-1">
            Drag & Drop Medical Report (PDF or Image)
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mb-4">
            Supports PDF clinical labs, blood test scans, and diagnostic image files. Automated OCR text extraction will parse lab markers.
          </p>

          <label
            htmlFor="file-upload-input"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold cursor-pointer transition-all shadow-sm"
          >
            Browse Computer Files
          </label>

          {/* Selected File Preview Badge */}
          {selectedFile && (
            <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>{selectedFile.name}</span>
              <span className="text-[10px] text-slate-400">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-1" />
            </div>
          )}
        </div>

        {/* Manual Text Area Option */}
        <div className="glass-card p-5">
          <label className="block text-xs font-bold text-slate-300 mb-2">
            Or Paste Medical Report Text directly:
          </label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste raw lab results (e.g. Fasting Glucose: 185 mg/dL, Total Cholesterol: 250 mg/dL, Potassium: 3.1 mEq/L, Current Meds: Metformin, Furosemide)..."
            rows={4}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 font-mono transition-all"
          />
        </div>

        {/* Submit & Process Button */}
        <button
          type="submit"
          disabled={isLoading || (!selectedFile && !rawText.trim())}
          className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            isLoading || (!selectedFile && !rawText.trim())
              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20 active:scale-[0.99]'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Running OCR Parser & Gemini Clinical Analysis...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Execute Clinical Pipeline & Save to Memory Vault</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
