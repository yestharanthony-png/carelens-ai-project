import React, { useState } from 'react';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';

export default function PdfExportButton({ report }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPdf = () => {
    if (!report) return;
    setIsExporting(true);

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const { patient_name, age, gender, diagnosis, medications, lab_values, findings, drug_alerts, risks, doctor_summary, patient_summary, upload_date, hitl_status } = report;

      // Header Background
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 40, 'F');

      // Visual Placeholder for Logo
      doc.setDrawColor(6, 182, 212); // cyan-400
      doc.setLineWidth(1);
      doc.rect(14, 10, 20, 20);
      doc.setTextColor(6, 182, 212);
      doc.setFontSize(8);
      doc.text('[LOGO]', 17, 21);

      // Document Title
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('MEDITWIN HOSPITAL', 40, 20);

      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184);
      doc.text('CLINICAL INTELLIGENCE & HEALTH TWIN REPORT', 40, 28);

      // Visual Placeholder for QR Code
      doc.setDrawColor(16, 185, 129); // emerald-500
      doc.rect(176, 10, 20, 20);
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(8);
      doc.text('[QR]', 182, 21);

      let yPos = 50;

      // Generation Date
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated: ${new Date(upload_date || Date.now()).toLocaleDateString()}`, 150, yPos - 3);

      // Patient Information Block
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(14, yPos, 182, 22, 2, 2, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Patient Name: ${patient_name || 'John Doe'}`, 18, yPos + 8);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Age: ${age || 52} Y/O   |   Gender: ${gender || 'Male'}   |   Diagnosis: ${diagnosis || 'Pending'}`, 18, yPos + 15);

      yPos += 30;

      // Doctor Approval Block
      doc.setFillColor(236, 253, 245); // emerald-50
      doc.setDrawColor(16, 185, 129); // emerald-500
      doc.rect(14, yPos, 182, 14, 'FD');
      doc.setTextColor(6, 78, 59); // emerald-900
      doc.setFont('helvetica', 'bold');
      doc.text(`CLINICIAN APPROVAL: ${hitl_status === 'APPROVED' ? 'VERIFIED BY ATTENDING PHYSICIAN' : 'PENDING REVIEW (UNVERIFIED)'}`, 18, yPos + 9);
      yPos += 22;

      // Doctor Summary
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('Physician Clinical Summary', 14, yPos);
      yPos += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const splitDoctor = doc.splitTextToSize(doctor_summary || 'No summary available.', 180);
      doc.text(splitDoctor, 14, yPos);
      yPos += (splitDoctor.length * 5) + 8;

      // Patient Summary
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('Patient-Friendly Summary', 14, yPos);
      yPos += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const splitPatient = doc.splitTextToSize(patient_summary || 'No summary available.', 180);
      doc.text(splitPatient, 14, yPos);
      yPos += (splitPatient.length * 5) + 12;

      // Check for new page
      if (yPos > 240) {
        doc.addPage();
        yPos = 20;
      }

      // Risk Scores & Health Twin Snapshot
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('Health Twin Risk Metrics', 14, yPos);
      yPos += 6;

      const diaRisk = risks?.diabetes_risk || { score: 75, level: 'High' };
      const heartRisk = risks?.heart_risk || { score: 80, level: 'High' };
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Diabetes Risk: ${diaRisk.score}% (${diaRisk.level})`, 18, yPos);
      doc.text(`Cardiovascular Risk: ${heartRisk.score}% (${heartRisk.level})`, 100, yPos);
      yPos += 12;

      // Drug Safety Alerts Table
      if (drug_alerts && drug_alerts.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(225, 29, 72); // rose-600
        doc.text('Critical Drug Safety & Interaction Alerts', 14, yPos);
        yPos += 6;

        drug_alerts.forEach((alert) => {
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          doc.text(`[${alert.severity}] ${alert.title}`, 18, yPos);
          yPos += 5;
          doc.setFont('helvetica', 'normal');
          const splitMsg = doc.splitTextToSize(alert.message, 175);
          doc.text(splitMsg, 18, yPos);
          yPos += (splitMsg.length * 5) + 4;
        });
      }

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('MEDITWIN AI Platform • Note: Logo and QR codes are visual placeholders pending hospital integration.', 14, 285);

      doc.save(`Meditwin_Hospital_Report_${patient_name.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleDownloadPdf}
      disabled={isExporting || !report}
      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
    >
      {isExporting ? (
        <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
      ) : (
        <Download className="w-4 h-4" />
      )}
      <span>Export Final Report PDF</span>
    </button>
  );
}
