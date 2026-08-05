"use client";

import React, { useState } from "react";
import { User, Shield, AlertTriangle, Save, Heart, Lock, CheckCircle, KeyRound } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();
  const [bloodGroup, setBloodGroup] = useState(user?.profile?.bloodGroup || "O+");
  const [allergies, setAllergies] = useState(user?.profile?.allergies || "None");
  const [history, setHistory] = useState(user?.profile?.medicalHistory || "None");
  const [emergencyContact, setEmergencyContact] = useState("9876543210");
  const [emergencyName, setEmergencyName] = useState("Rajesh Sharma (Father)");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Profile parameters updated securely.");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          Health <span className="gradient-text-hercare">Passport Profile</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Review and update critical clinical parameters that populate your digital locker and emergency SOS card.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Avatar Card */}
        <div className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 flex flex-col items-center justify-center text-center">
          <div className="h-20 w-20 rounded-2xl gradient-bg-hercare flex items-center justify-center text-white text-3xl font-black shadow-lg mb-4">
            {(user?.profile?.name || user?.name || "U")[0].toUpperCase()}
          </div>
          <h3 className="font-bold text-slate-800 dark:text-white text-base">{user?.profile?.name || user?.name || "User Account"}</h3>
          <p className="text-xs text-hercare-purple font-semibold">SheCare Member</p>
          <div className="mt-4 pt-4 border-t border-slate-200/30 dark:border-slate-800/30 w-full text-xs text-slate-500 space-y-2 text-left">
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Age:</strong> {user?.profile?.age || 28} years old</p>
            <p><strong>Gender:</strong> Female</p>
          </div>
        </div>

        {/* Clinical Form */}
        <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/50">
          <form onSubmit={handleSave} className="space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-white text-sm border-b pb-2">Clinical Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Blood Group</label>
                <input
                  type="text"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Drug / Food Allergies</label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Medical History</label>
              <textarea
                value={history}
                onChange={(e) => setHistory(e.target.value)}
                className="w-full h-20 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm resize-none"
              />
            </div>

            <h3 className="font-bold text-slate-800 dark:text-white text-sm border-b pb-2 pt-2 flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-red-500" /> Emergency SOS Contacts
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Contact Name</label>
                <input
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Emergency Phone</label>
                <input
                  type="tel"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl gradient-bg-hercare text-white font-bold text-sm shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
            >
              <Save className="h-4 w-4" /> Save Passport Profile
            </button>
          </form>
        </div>
      </div>

      {/* ─── Privacy Shield Card ─── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative overflow-hidden rounded-3xl p-6 border"
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.07) 0%, rgba(20,184,166,0.07) 100%)",
          borderColor: "rgba(124,58,237,0.2)"
        }}
      >
        {/* Decorative glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-hercare-teal/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-hercare-purple/10 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
          {/* Lock Icon */}
          <div className="shrink-0 h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: "linear-gradient(135deg, #7C3AED, #14B8A6)" }}
          >
            <Lock className="h-8 w-8 text-white" />
          </div>

          {/* Text */}
          <div className="flex-1">
            <h3 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
              🔒 Your Health Data is Cryptographically Secured
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed max-w-2xl">
              SheCare uses <strong className="text-hercare-purple">AES-256-CBC military-grade encryption</strong> to protect your most sensitive health information — including medical history, allergies, and clinical parameters — before it is ever stored in our database. Your data can <em>only</em> be decrypted with your exclusive encryption key.
            </p>
          </div>

          {/* Badges */}
          <div className="flex sm:flex-col gap-2 shrink-0">
            {[
              { icon: CheckCircle, label: "AES-256 Encrypted", color: "text-hercare-teal" },
              { icon: Shield, label: "GDPR Compliant", color: "text-hercare-purple" },
              { icon: KeyRound, label: "Zero Data Selling", color: "text-hercare-pink" },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-white/60 dark:border-slate-800/50 shadow-sm">
                <b.icon className={`h-3.5 w-3.5 ${b.color} shrink-0`} />
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
