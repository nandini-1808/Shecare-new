"use client";

import React, { useState } from "react";
import { Shield, FileText, Upload, Download, Share2, Plus, Calendar, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface DocumentRecord {
  id: string;
  reportType: "Lab Report" | "Prescription" | "Vaccination" | "Medical History";
  fileName: string;
  date: string;
  notes: string;
}

const INITIAL_RECORDS: DocumentRecord[] = [
  {
    id: "1",
    reportType: "Lab Report",
    fileName: "Thyroid_Panel_June_2026.pdf",
    date: "2026-06-18",
    notes: "TSH normal range. T3 & T4 levels show minor fluctuations. Recommended checkup in 6 months."
  },
  {
    id: "2",
    reportType: "Prescription",
    fileName: "PCOS_Gynecologist_Prescription.pdf",
    date: "2026-05-10",
    notes: "Dr. Priya Menon. Recommended Metformin 500mg, Iron supplements, and Vitamin D3."
  },
  {
    id: "3",
    reportType: "Vaccination",
    fileName: "HPV_Vaccine_Dose_2.pdf",
    date: "2026-03-24",
    notes: "Completed second dose of HPV vaccine at Apollo Clinic. Next dose scheduled for September 2026."
  }
];

export default function HealthPassportPage() {
  const [records, setRecords] = useState<DocumentRecord[]>(INITIAL_RECORDS);
  const [uploadedName, setUploadedName] = useState("");
  const [reportType, setReportType] = useState<DocumentRecord["reportType"]>("Lab Report");
  const [notes, setNotes] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedName.trim()) return;

    const newRecord: DocumentRecord = {
      id: Date.now().toString(),
      reportType,
      fileName: uploadedName.endsWith(".pdf") ? uploadedName : `${uploadedName}.pdf`,
      date: new Date().toISOString().split("T")[0],
      notes: notes || "Uploaded file explanation"
    };

    setRecords([newRecord, ...records]);
    setUploadedName("");
    setNotes("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800/50">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">
            Digital <span className="gradient-text-hercare">Health Passport</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Store medical records, lab reports, prescriptions, and vaccinations securely. Share records with verified doctors instantly.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md hover:scale-105 transition-all flex items-center gap-1 shrink-0"
        >
          <Plus className="h-4 w-4" /> Upload Document
        </button>
      </div>

      {/* Add Document Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-slate-800"
        >
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Document Name</label>
                <input
                  type="text"
                  required
                  value={uploadedName}
                  onChange={(e) => setUploadedName(e.target.value)}
                  placeholder="e.g. Blood_Test_July_2026"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Document Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as DocumentRecord["reportType"])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-sm"
                >
                  <option value="Lab Report">Lab Report</option>
                  <option value="Prescription">Prescription</option>
                  <option value="Vaccination">Vaccination</option>
                  <option value="Medical History">Medical History</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Doctor Notes / Description</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Explain what this document covers..."
                className="w-full h-20 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-sm resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md"
            >
              Confirm Upload
            </button>
          </form>
        </motion.div>
      )}

      {/* Encryption Banner */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-hercare-teal/10 border border-hercare-teal/20 text-hercare-teal text-xs">
        <Shield className="h-4 w-4 shrink-0" />
        <span>All medical documents are fully encrypted at rest and during transmission. Access is restricted exclusively to your authorization credentials.</span>
      </div>

      {/* Passport Locker Cards */}
      <div className="space-y-4">
        {records.map((rec, i) => (
          <motion.div
            key={rec.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center"
          >
            <div className="flex gap-4">
              <div className="h-12 w-12 rounded-xl bg-hercare-purple/10 text-hercare-purple flex items-center justify-center shrink-0">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">{rec.fileName}</h3>
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-hercare-purple/10 text-hercare-purple uppercase">
                    {rec.reportType}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Uploaded on {rec.date}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 italic mt-1.5 leading-relaxed max-w-xl">
                  Note: {rec.notes}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800 shrink-0">
              <button
                onClick={() => alert("Decrypting and generating file package for download...")}
                className="flex-1 md:flex-initial flex items-center justify-center gap-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 hover:border-hercare-purple hover:text-hercare-purple text-xs font-bold"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
              <button
                onClick={() => alert("Creating secure sharing link for doctor verification...")}
                className="flex-1 md:flex-initial flex items-center justify-center gap-1 px-4 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md"
              >
                <Share2 className="h-3.5 w-3.5" /> Share Record
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
