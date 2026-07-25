import React from 'react';
import { Activity, User, FilePlus } from 'lucide-react';

export default function Header({ currentPatient, onSelectPatient, onNewUpload }) {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 tracking-tight">
              MEDITWIN AI
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-medium">Intelligent Healthcare Analysis & Guidance</p>
        </div>
      </div>

      {/* Patient Switcher */}
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
          <User className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">Patient:</span>
          <select
            value={currentPatient}
            onChange={(e) => onSelectPatient(e.target.value)}
            className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer pr-1"
          >
            <option value="John Doe" className="bg-slate-900 text-slate-200">John Doe (52M - Diabetes & K+ Alert)</option>
            <option value="Sarah Jenkins" className="bg-slate-900 text-slate-200">Sarah Jenkins (61F - Cardiac Lipid)</option>
            <option value="Robert Chen" className="bg-slate-900 text-slate-200">Robert Chen (68M - Renal & CKD)</option>
          </select>
        </div>

        {/* Upload Button */}
        <button
          onClick={onNewUpload}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-semibold text-xs transition-all shadow-md shadow-cyan-500/20 active:scale-95 cursor-pointer"
        >
          <FilePlus className="w-4 h-4" />
          <span>Upload Medical Report</span>
        </button>
      </div>
    </header>
  );
}
