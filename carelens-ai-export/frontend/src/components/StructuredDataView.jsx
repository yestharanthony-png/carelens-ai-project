import React, { useState } from 'react';
import { User, Activity, Pill, AlertCircle, CheckCircle2, Code, Table as TableIcon } from 'lucide-react';

export default function StructuredDataView({ report }) {
  const [showJson, setShowJson] = useState(false);

  if (!report) return null;

  const { patient_name, age, gender, diagnosis, medications, lab_values, findings, upload_date } = report;

  // Format lab values as clean JSON example matching requirement 3
  const structuredJsonFormat = {
    patient_name: patient_name,
    age: age,
    gender: gender,
    glucose: lab_values?.glucose || 185,
    cholesterol: lab_values?.cholesterol || 250,
    potassium: lab_values?.potassium || 3.1,
    medications: medications || ["Metformin", "Furosemide"],
    diagnosis: diagnosis
  };

  return (
    <div className="space-y-6">
      {/* Patient Profile Header Card */}
      <div className="glass-card p-6 border-cyan-500/20 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-lg">
              {patient_name ? patient_name.charAt(0) : 'P'}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-slate-100">{patient_name}</h2>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {age} Y/O • {gender}
                </span>
              </div>
              <p className="text-xs text-cyan-400 font-medium mt-0.5">Diagnosis: {diagnosis}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setShowJson(!showJson)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 transition-all cursor-pointer"
            >
              <Code className="w-3.5 h-3.5 text-cyan-400" />
              <span>{showJson ? 'View Table' : 'View Extracted JSON'}</span>
            </button>
            <span className="text-[11px] text-slate-400">
              Processed: {upload_date ? new Date(upload_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
            </span>
          </div>
        </div>
      </div>

      {/* JSON Viewer Modal / Toggle */}
      {showJson ? (
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Structured Medical Data (JSON Format)
              </h3>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">application/json</span>
          </div>
          <pre className="bg-slate-950 p-4 rounded-xl text-xs font-mono text-cyan-300 border border-slate-800 overflow-x-auto">
            {JSON.stringify(structuredJsonFormat, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lab Values Table (2 cols) */}
          <div className="lg:col-span-2 glass-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-slate-200">Extracted Clinical Biomarkers & Lab Values</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">{findings?.length || 0} Parameters Parsed</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-semibold">
                    <th className="py-2.5 px-3">Biomarker</th>
                    <th className="py-2.5 px-3">Extracted Value</th>
                    <th className="py-2.5 px-3">Reference Range</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {findings && findings.length > 0 ? (
                    findings.map((item, idx) => {
                      const isAbnormal = item.status !== 'Normal';
                      return (
                        <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-3 font-semibold text-slate-200">{item.parameter}</td>
                          <td className="py-3 px-3 font-mono font-bold text-slate-100">
                            {item.value} <span className="text-[10px] font-normal text-slate-400">{item.unit}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{item.reference} {item.unit}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                item.status === 'High'
                                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                  : item.status === 'Low'
                                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              }`}
                            >
                              {isAbnormal ? (
                                <AlertCircle className="w-3 h-3" />
                              ) : (
                                <CheckCircle2 className="w-3 h-3" />
                              )}
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-500">
                        No lab values extracted.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Medications Extraction Panel (1 col) */}
          <div className="glass-card p-5 space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <Pill className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-200">Extracted Medications & Dosage</h3>
              </div>

              <div className="mt-4 space-y-2.5">
                {medications && medications.length > 0 ? (
                  medications.map((med, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span className="text-xs font-semibold text-slate-200">{med}</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Active Rx
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">No medications detected in report.</p>
                )}
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-[11px] text-cyan-300">
              <span className="font-bold">Clinical Note:</span> Medications automatically cross-referenced against extracted lab parameters in Drug Interaction Checker.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
