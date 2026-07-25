import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ReportUploader from '../components/ReportUploader';
import StructuredDataView from '../components/StructuredDataView';
import RiskDashboard from '../components/RiskDashboard';
import DrugInteractionPanel from '../components/DrugInteractionPanel';
import GeminiSummaryView from '../components/GeminiSummaryView';
import HealthTwinVault from '../components/HealthTwinVault';
import PdfExportButton from '../components/PdfExportButton';
import PipelineStepper from '../components/PipelineStepper';
import { AuthContext } from '../context/AuthContext';
import ChatbotPanel from '../components/ChatbotPanel';
export default function DoctorDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentPatient, setCurrentPatient] = useState('John Doe');
  const [currentReport, setCurrentReport] = useState(null);
  const [patientTwin, setPatientTwin] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const [isBackendDown, setIsBackendDown] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        await axios.get('/api/health');
        setIsBackendDown(false);
      } catch (err) {
        setIsBackendDown(true);
      }
    };
    checkHealth();
    fetchPatientTwin(currentPatient);
  }, [currentPatient]);

  const fetchPatientTwin = async (patientName) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await axios.get(`/api/patients/${encodeURIComponent(patientName)}/twin`);
      setPatientTwin(res.data);
      if (res.data.latest_report_id) {
        try {
          const repRes = await axios.get(`/api/reports/${res.data.latest_report_id}`);
          setCurrentReport(repRes.data);
        } catch (e) {
          // Fallback handled silently
        }
      }
    } catch (err) {
      console.warn("API offline or starting up.", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeReport = async ({ file, text }) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      if (text) formData.append('text', text);

      const res = await axios.post('/api/reports/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setCurrentReport(res.data);
      setCurrentPatient(res.data.patient_name);
      setActiveTab('dashboard');
      fetchPatientTwin(res.data.patient_name);
    } catch (err) {
      setCurrentReport(null);
      setPatientTwin(null);
      setErrorMsg(err.response?.data?.detail || err.message || "Upload failed: Could not connect to backend API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeSample = async (sampleId) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await axios.post(`/api/reports/analyze-sample/${sampleId}`);
      setCurrentReport(res.data);
      setCurrentPatient(res.data.patient_name);
      setActiveTab('dashboard');
      fetchPatientTwin(res.data.patient_name);
    } catch (err) {
      setErrorMsg("Could not load sample report.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1329] text-slate-100 flex flex-col font-sans">
      <Header
        currentPatient={currentPatient}
        onSelectPatient={(name) => setCurrentPatient(name)}
        onNewUpload={() => setActiveTab('upload')}
      />
      <div className="flex justify-end px-6 pt-2">
         <button onClick={logout} className="text-xs text-rose-400 hover:underline">Log Out ({user.name})</button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden max-w-7xl w-full mx-auto p-4 md:p-6 gap-6">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          drugAlertCount={currentReport?.drug_alerts?.length || 0}
        />

        <main className="flex-1 space-y-6 overflow-y-auto pr-1">
          {isBackendDown && (
            <div className="p-4 mb-4 rounded-xl bg-rose-900/40 border border-rose-500/50 text-rose-200 text-sm flex items-center justify-between shadow-lg shadow-rose-900/20">
              <span className="font-semibold text-rose-100 flex items-center gap-2">
                <span className="animate-pulse h-2 w-2 rounded-full bg-rose-500 inline-block"></span>
                CRITICAL ERROR: Backend API is offline. Reconnecting...
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="font-bold underline cursor-pointer">Dismiss</button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100">Doctor Portal - Clinical Intelligence</h2>
                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-cyan-400 border border-slate-700">
                  {currentPatient}
                </span>
              </div>
            </div>
            {currentReport && <PdfExportButton report={currentReport} />}
          </div>

          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <PipelineStepper 
                report={currentReport} 
                onUpdateReport={(updated) => {
                  setCurrentReport(updated);
                  if (updated.hitl_status === 'APPROVED') {
                    setActiveTab('summaries');
                  }
                }} 
              />
              <StructuredDataView report={currentReport} />
              <RiskDashboard report={currentReport} />
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-6">
              <ReportUploader
                onAnalyzeReport={handleAnalyzeReport}
                onAnalyzeSample={handleAnalyzeSample}
                isLoading={isLoading}
              />
              {currentReport && (
                <PipelineStepper 
                  report={currentReport} 
                  onUpdateReport={(updated) => {
                    setCurrentReport(updated);
                    if (updated.hitl_status === 'APPROVED') {
                      setActiveTab('summaries');
                    }
                  }} 
                />
              )}
            </div>
          )}

          {activeTab === 'risk_drugs' && (
            <div className="space-y-6">
              <DrugInteractionPanel report={currentReport} />
              <RiskDashboard report={currentReport} />
            </div>
          )}

          {activeTab === 'summaries' && (
            <GeminiSummaryView report={currentReport} />
          )}

          {activeTab === 'twin' && (
            <HealthTwinVault patientTwin={patientTwin} />
          )}
        </main>
      </div>
      <ChatbotPanel currentReport={currentReport} />
    </div>
  );
}
