"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Calendar, Activity, Shield, User, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

export default function OnboardingPage() {
  const { saveOnboardingProfile } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Form parameters
  const [age, setAge] = useState(25);
  const [height, setHeight] = useState(160);
  const [weight, setWeight] = useState(55);
  const [medicalHistory, setMedicalHistory] = useState("None");
  const [allergies, setAllergies] = useState("None");
  const [healthGoals, setHealthGoals] = useState("Hormonal balance");

  // HerCare specialized onboarding parameters
  const [cycleLength, setCycleLength] = useState(28);
  const [pregnancyStatus, setPregnancyStatus] = useState("not_pregnant");
  const [pcosStatus, setPcosStatus] = useState("no");

  const handleSubmit = async () => {
    await saveOnboardingProfile({
      age,
      gender: "female",
      height,
      weight,
      medicalHistory: `PCOS: ${pcosStatus}. History: ${medicalHistory}`,
      allergies,
      healthGoals: `Pregnancy Status: ${pregnancyStatus}. Goals: ${healthGoals}`,
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-hercare-purple/10 blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-hercare-pink/10 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg glass-card p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/50 shadow-2xl relative z-10"
      >
        <div className="text-center mb-6">
          <div className="h-12 w-12 rounded-2xl gradient-bg-hercare flex items-center justify-center mx-auto shadow-lg mb-3">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">Let&apos;s build your passport</h1>
          <p className="text-xs text-slate-400 mt-1">This feeds into your personalized AI metrics.</p>
        </div>

        {/* Step Indicator */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-all duration-350 ${
                s <= step ? "gradient-bg-hercare" : "bg-slate-200 dark:bg-slate-800"
              }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <div className="space-y-6">
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Step 1: Core Parameters</h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Height (cm)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Weight (kg)</label>
                    <input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Step 2: Menstrual & Hormonal Parameters</h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Cycle Length (days)</label>
                  <input
                    type="number"
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Pregnancy Status</label>
                  <select
                    value={pregnancyStatus}
                    onChange={(e) => setPregnancyStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  >
                    <option value="not_pregnant">Not Pregnant</option>
                    <option value="pregnant">Pregnant</option>
                    <option value="lactating">Lactating Mother</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Diagnosed PCOS/PCOD?</label>
                  <select
                    value={pcosStatus}
                    onChange={(e) => setPcosStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  >
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                    <option value="suspected">Suspected</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Step 3: Clinical Summaries</h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Allergies</label>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="e.g. Penicillin, Pollen, None"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Medical History</label>
                  <input
                    type="text"
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    placeholder="e.g. Mild Asthma, Thyroid issues, None"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Health Goals</label>
                  <input
                    type="text"
                    value={healthGoals}
                    onChange={(e) => setHealthGoals(e.target.value)}
                    placeholder="e.g. Regulate period, reduce stress"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-4 mt-8">
          {step > 1 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex-1 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 font-bold text-xs hover:bg-slate-100 transition-all"
            >
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              className="flex-1 py-3.5 rounded-2xl gradient-bg-hercare text-white font-bold text-xs shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-1.5"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="flex-1 py-3.5 rounded-2xl gradient-bg-hercare text-white font-bold text-xs shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-1.5"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
