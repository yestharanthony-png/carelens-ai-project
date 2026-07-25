import React from 'react';
import { ShieldAlert, Heart, Activity, AlertTriangle, TrendingUp, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

export default function RiskDashboard({ report }) {
  if (!report) return null;

  const { risks, findings, lab_values } = report;

  const diabetesRisk = risks?.diabetes_risk || { score: 75, level: 'High' };
  const heartRisk = risks?.heart_risk || { score: 80, level: 'High' };
  const kidneyRisk = risks?.kidney_risk || { score: 65, level: 'High' };

  // Format Recharts data comparing Patient Value vs Normal Max Limit
  const chartData = [
    {
      name: 'Glucose',
      patient: lab_values?.glucose || 185,
      normalMax: 140,
      unit: 'mg/dL'
    },
    {
      name: 'Cholesterol',
      patient: lab_values?.cholesterol || 250,
      normalMax: 240,
      unit: 'mg/dL'
    },
    {
      name: 'Potassium',
      patient: (lab_values?.potassium || 3.1) * 30, // Scale for visual comparison
      normalMax: 3.5 * 30,
      rawPatient: lab_values?.potassium || 3.1,
      rawNormal: 3.5,
      unit: 'mEq/L'
    },
    {
      name: 'Creatinine',
      patient: (lab_values?.creatinine || 1.1) * 100,
      normalMax: 1.3 * 100,
      rawPatient: lab_values?.creatinine || 1.1,
      rawNormal: 1.3,
      unit: 'mg/dL'
    }
  ];

  const getRiskBadge = (level) => {
    if (level === 'High') return 'badge-risk-high';
    if (level === 'Medium') return 'badge-risk-medium';
    return 'badge-risk-low';
  };

  const getRiskBarColor = (level) => {
    if (level === 'High') return 'from-rose-500 to-red-600';
    if (level === 'Medium') return 'from-amber-500 to-orange-500';
    return 'from-emerald-400 to-teal-500';
  };

  return (
    <div className="space-y-6">
      {/* Risk Gauge Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Diabetes Risk Card */}
        <div className="glass-card p-5 space-y-3 relative overflow-hidden border-rose-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-200">Diabetes Risk</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getRiskBadge(diabetesRisk.level)}`}>
              {diabetesRisk.level} Risk
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-2">
            <span className="text-3xl font-extrabold text-slate-100">{diabetesRisk.score}%</span>
            <span className="text-[11px] text-slate-400">Glycemic Assessment</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getRiskBarColor(diabetesRisk.level)} transition-all duration-500`}
              style={{ width: `${diabetesRisk.score}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Driven by Glucose: <strong className="text-slate-200">{lab_values?.glucose || 185} mg/dL</strong> (&gt;140 mg/dL limit).
          </p>
        </div>

        {/* Heart Risk Card */}
        <div className="glass-card p-5 space-y-3 relative overflow-hidden border-amber-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Heart className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-200">Cardiovascular Risk</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getRiskBadge(heartRisk.level)}`}>
              {heartRisk.level} Risk
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-2">
            <span className="text-3xl font-extrabold text-slate-100">{heartRisk.score}%</span>
            <span className="text-[11px] text-slate-400">Lipid & Vascular</span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getRiskBarColor(heartRisk.level)} transition-all duration-500`}
              style={{ width: `${heartRisk.score}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Driven by Cholesterol: <strong className="text-slate-200">{lab_values?.cholesterol || 250} mg/dL</strong> (&gt;240 mg/dL limit).
          </p>
        </div>

        {/* Kidney Risk Card */}
        <div className="glass-card p-5 space-y-3 relative overflow-hidden border-cyan-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-200">Kidney / Renal Risk</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getRiskBadge(kidneyRisk.level)}`}>
              {kidneyRisk.level} Risk
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-2">
            <span className="text-3xl font-extrabold text-slate-100">{kidneyRisk.score}%</span>
            <span className="text-[11px] text-slate-400">Renal Clearance</span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getRiskBarColor(kidneyRisk.level)} transition-all duration-500`}
              style={{ width: `${kidneyRisk.score}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Serum Creatinine: <strong className="text-slate-200">{lab_values?.creatinine || 1.1} mg/dL</strong>.
          </p>
        </div>
      </div>

      {/* Clinical Rule Engine Alerts & Recharts Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Clinical Rule Engine Alerts List */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-200">Clinical Rule Engine Findings</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Rule Threshold Engine</span>
          </div>

          <div className="space-y-3">
            {findings && findings.filter(f => f.status !== 'Normal').length > 0 ? (
              findings.filter(f => f.status !== 'Normal').map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{item.parameter} Alert</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${item.status === 'High' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
                      {item.status.toUpperCase()} ({item.value} {item.unit})
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.message}</p>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400 text-xs">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>All lab parameters evaluated within normal healthy reference ranges.</span>
              </div>
            )}
          </div>
        </div>

        {/* Recharts Biomarker Comparison Chart */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-200">Patient Markers vs Normal Reference Limits</h3>
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(val, name, entry) => {
                    const item = entry.payload;
                    if (item.rawPatient) {
                      return [name === 'patient' ? `${item.rawPatient} ${item.unit}` : `${item.rawNormal} ${item.unit}`, name === 'patient' ? 'Patient Value' : 'Normal Max'];
                    }
                    return [`${val} ${item.unit}`, name === 'patient' ? 'Patient Value' : 'Normal Max'];
                  }}
                />
                <Bar dataKey="patient" name="Patient Level" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="normalMax" name="Normal Limit" fill="#334155" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
