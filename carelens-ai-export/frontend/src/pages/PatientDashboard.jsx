import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { ShieldAlert, Activity, HeartPulse, User, Calendar, FileText } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import PatientChatbot from '../components/PatientChatbot';

export default function PatientDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [report, setReport] = useState(null);
  const [twin, setTwin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    setIsLoading(true);
    try {
      // Assuming user.name is the patient name for prototype
      const res = await axios.get(`/api/patients/${encodeURIComponent(user.name)}/twin`);
      setTwin(res.data);
      if (res.data.latest_report_id) {
        const repRes = await axios.get(`/api/reports/${res.data.latest_report_id}`);
        setReport(repRes.data);
      }
    } catch (err) {
      setErrorMsg("Could not load your medical profile.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-[#0b1329] flex items-center justify-center text-emerald-400">Loading Patient Portal...</div>;
  }

  // Removed blocking !report check so empty dashboard shell can render

  // Derive high severity rules
  const highSeverityRules = report.findings?.filter(f => f.status === 'High' || f.status === 'Critical') || [];

  return (
    <div className="min-h-screen bg-[#0b1329] text-slate-100 flex font-sans">
      <div className="flex-1 flex flex-col max-w-6xl w-full mx-auto p-4 md:p-6 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-2xl">
            <HeartPulse className="w-8 h-8" />
            <span>My Health Portal</span>
          </div>
          <button onClick={logout} className="text-sm font-semibold text-rose-400 hover:underline">
            Log Out
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-500/20 text-rose-300 rounded-xl">{errorMsg}</div>
        )}

        {/* 1. Patient Info Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 bg-slate-900/50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1"><User className="w-3 h-3"/> Name</span>
              <div className="font-bold text-slate-100">{report?.patient_name || twin?.patient_name || user.name}</div>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-wider">Age / Gender</span>
              <div className="font-bold text-slate-100">{report?.age || twin?.age || '--'} y/o {report?.gender || twin?.gender || '--'}</div>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1"><FileText className="w-3 h-3"/> Report ID</span>
              <div className="font-bold text-emerald-400 font-mono text-sm">{report?.report_id || 'PENDING'}</div>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1"><Calendar className="w-3 h-3"/> Date</span>
              <div className="font-bold text-slate-100">{report ? new Date(report.upload_date || Date.now()).toLocaleDateString() : 'N/A'}</div>
            </div>
          </div>
        </div>

        {/* 2. Risk Prediction */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/40 to-slate-900 border border-emerald-500/20">
           <h3 className="text-lg font-bold text-emerald-400 mb-2 flex items-center gap-2">
             <Activity className="w-5 h-5" /> Overall Health Risk Assessment
           </h3>
           <div className="text-3xl font-bold text-white">
             {twin?.latest_risk_level || 'Moderate Risk'}
           </div>
        </div>

        {/* 3. Safety Warnings (High Severity Fired Rules) */}
        {highSeverityRules.length > 0 ? (
          <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-500/30">
            <h3 className="text-lg font-bold text-amber-400 mb-4 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" /> Safety Warnings & Alerts
            </h3>
            <div className="space-y-3">
              {highSeverityRules.map((f, i) => (
                <div key={i} className="p-3 bg-slate-950/50 rounded-xl border border-amber-500/20">
                  <div className="font-bold text-amber-300">{f.parameter}: {f.value} {f.unit}</div>
                  <div className="text-sm text-amber-100/80 mt-1">{f.message}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          !report && (
            <div className="p-6 rounded-2xl glass-panel border border-slate-800 text-center text-slate-400">
              Your physician has not processed any active medical reports for your profile yet. 
            </div>
          )
        )}

        {/* 4. Drug Interactions */}
        {report?.drug_alerts?.length > 0 && (
          <div className="p-6 rounded-2xl bg-rose-950/30 border border-rose-500/30">
            <h3 className="text-lg font-bold text-rose-400 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5" /> Drug Interaction Alerts
            </h3>
            <div className="space-y-3">
              {report.drug_alerts.map((alert, i) => (
                <div key={i} className="p-3 bg-slate-950/50 rounded-xl border border-rose-500/20">
                  <div className="font-bold text-rose-300">{alert.title}</div>
                  <div className="text-sm text-rose-100/80 mt-1">{alert.message}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Summaries */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 relative">
            {/* Notification Badge if HITL is approved */}
            {report?.hitl_status === 'APPROVED' && (
              <div className="absolute -top-3 -right-3 px-3 py-1 bg-amber-500 text-slate-950 text-[10px] font-bold rounded-full shadow-lg shadow-amber-500/30 animate-pulse flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> New Verified Insights from Doctor
              </div>
            )}
            <h3 className="text-lg font-bold text-cyan-400 mb-4">Your Summary</h3>
            <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
              {report?.patient_summary || "No patient summary available."}
            </div>
          </div>
          <div className="p-6 rounded-2xl glass-panel border border-slate-800">
            <h3 className="text-lg font-bold text-slate-400 mb-4">Doctor's Clinical Notes</h3>
            <div className="text-sm text-slate-400 whitespace-pre-wrap leading-relaxed font-mono">
              {report?.doctor_summary || "No clinical notes available."}
            </div>
          </div>
        </div>
      </div>

      {/* 6. Patient Chatbot Sidebar */}
      <PatientChatbot patientName={report?.patient_name || twin?.patient_name || user.name} />
    </div>
  );
}
