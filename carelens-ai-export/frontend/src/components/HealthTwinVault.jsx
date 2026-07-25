import React from 'react';
import { Database, UserCheck, Calendar, Bell, Shield, FileText, CheckCircle2, AlertCircle, Clock, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function HealthTwinVault({ patientTwin }) {
  if (!patientTwin) {
    return (
      <div className="glass-card p-8 text-center text-slate-400">
        <Database className="w-8 h-8 text-cyan-400 mx-auto mb-2 animate-spin" />
        <span>Loading Health Twin Memory Vault...</span>
      </div>
    );
  }

  const { patient_name, age, gender, current_conditions, current_medications, latest_risk_level, last_report_date, risks, reminders, report_history } = patientTwin;

  return (
    <div className="space-y-6">
      {/* Patient Health Twin Profile Card */}
      <div className="glass-card p-6 border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-2xl font-bold">
              {patient_name ? patient_name.charAt(0) : 'P'}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-extrabold text-slate-100">{patient_name}</h2>
                <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                  latest_risk_level === 'High' ? 'badge-risk-high' : 'badge-risk-medium'
                }`}>
                  {latest_risk_level} Risk Profile
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {age} Y/O • {gender} • Health Memory Vault ID: <span className="font-mono text-cyan-400">HT-{patient_name.replace(/\s+/g, '')}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">Last Report Date</span>
              <span className="text-slate-200 font-bold font-mono">
                {last_report_date ? new Date(last_report_date).toLocaleDateString() : '2026-07-22'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold">Total Reports</span>
              <span className="text-cyan-400 font-bold text-sm">{report_history?.length || 1} Archived</span>
            </div>
          </div>
        </div>

        {/* Health Twin Current State Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-800/80">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Current Conditions & Diagnoses
            </span>
            <p className="text-xs font-semibold text-slate-200">{current_conditions}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Active Prescribed Medications
            </span>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {current_medications && current_medications.length > 0 ? (
                current_medications.map((m, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-xs font-medium">
                    {m}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">None recorded</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Follow-Up Reminder Checker & Report Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Follow-Up Reminders */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-200">Follow-Up Reminder Checker</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Automated Protocol</span>
          </div>

          <div className="space-y-3">
            {reminders && reminders.length > 0 ? (
              reminders.map((rem, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-200">{rem.title}</span>
                      {rem.urgent && (
                        <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          URGENT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{rem.description}</p>
                  </div>
                  <span className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 whitespace-nowrap">
                    {rem.frequency}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">No pending follow-up reminders.</p>
            )}
          </div>
        </div>

        {/* Risk Trend Timeline Graph */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-200">Historical Risk Trend</h3>
            </div>
          </div>
          
          <div className="h-48 w-full">
            {report_history && report_history.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={report_history.map(r => ({
                  date: new Date(r.date || r.upload_date).toLocaleDateString(),
                  riskScore: r.risk_level === 'High' ? 80 : r.risk_level === 'Medium' ? 50 : 20
                })).reverse()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }}
                    itemStyle={{ color: '#22d3ee' }}
                  />
                  <Line type="monotone" dataKey="riskScore" stroke="#22d3ee" strokeWidth={2} dot={{ r: 4, fill: '#0f172a', stroke: '#22d3ee' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500 text-xs italic">
                Insufficient historical data for trend analysis.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
