import React from 'react';
import { ShieldAlert, Pill, AlertOctagon, CheckCircle2, Stethoscope, AlertTriangle } from 'lucide-react';

export default function DrugInteractionPanel({ report }) {
  if (!report) return null;

  const { medications, drug_alerts, lab_values } = report;

  return (
    <div className="space-y-6">
      {/* Active Medications Grid */}
      <div className="glass-card p-5 border-cyan-500/20">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-200">Extracted Active Medications</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">{medications?.length || 0} Medications Detected</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {medications && medications.length > 0 ? (
            medications.map((med, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold text-xs">
                    Rx
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{med}</h4>
                    <span className="text-[10px] text-slate-400">Oral Administration</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Active
                </span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 italic col-span-3">No active medications detected in current report.</p>
          )}
        </div>
      </div>

      {/* Drug Interaction Safety Checker Alerts */}
      <div className="glass-card p-6 border-rose-500/30 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-400 animate-pulse" />
            <div>
              <h3 className="text-base font-bold text-slate-100">Drug Interaction & Polypharmacy Checker</h3>
              <p className="text-xs text-slate-400">Cross-references active prescriptions against serum biomarkers and disease contraindications.</p>
            </div>
          </div>

          <span className={`px-3 py-1 text-xs font-bold rounded-full ${
            drug_alerts && drug_alerts.length > 0
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
          }`}>
            {drug_alerts?.length || 0} Safety Alert{drug_alerts?.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="space-y-4 mt-2">
          {drug_alerts && drug_alerts.length > 0 ? (
            drug_alerts.map((alert, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-900/90 border border-rose-500/30 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase rounded bg-rose-500 text-slate-950">
                      {alert.severity || 'CRITICAL'}
                    </span>
                    <h4 className="text-sm font-bold text-rose-300">{alert.title}</h4>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{alert.drug}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/20 text-xs text-rose-200/90 leading-relaxed font-medium">
                  {alert.message}
                </div>

                {alert.recommendation && (
                  <div className="flex items-start gap-2.5 pt-1 text-xs text-slate-300">
                    <Stethoscope className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-cyan-300">Clinical Recommendation: </strong>
                      <span>{alert.recommendation}</span>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <div>
                <strong className="text-emerald-300 text-sm block">No Adverse Drug Interactions Detected</strong>
                <span>Prescribed medications show no immediate contraindications with current serum electrolyte or metabolic lab parameters.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
