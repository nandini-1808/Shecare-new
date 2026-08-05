"use client";

import React, { useState } from "react";
import { Sparkles, Globe, Shield, ChevronRight, Filter } from "lucide-react";
import { motion } from "framer-motion";

interface Scheme {
  id: string;
  name: string;
  description: string;
  eligibility: string;
  benefits: string;
  category: string;
  link: string;
  matchScore?: number;
}

const SCHEMES_CATEGORIES = ["All", "Maternal", "Student", "Senior", "Rural", "Urban"];

const MOCK_SCHEMES: Scheme[] = [
  {
    id: "1",
    name: "Janani Suraksha Yojana (JSY)",
    description: "A safe motherhood intervention under the National Health Mission to reduce maternal and neonatal mortality by promoting institutional delivery among poor pregnant women.",
    eligibility: "All pregnant women delivering in government health facilities and accredited private institutions.",
    benefits: "Direct cash assistance (up to ₹1,400 in rural areas and ₹1,000 in urban areas) and free institutional care.",
    category: "Maternal",
    link: "https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309",
    matchScore: 98
  },
  {
    id: "2",
    name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    description: "A maternity benefit program implemented in all districts of the country in accordance with the provision of the National Food Security Act, 2013.",
    eligibility: "Pregnant Women and Lactating Mothers (PW&LM) for the first living child of the family.",
    benefits: "Cash incentive of ₹5,000 in three installments directly to bank accounts for nutrition and rest.",
    category: "Maternal",
    link: "https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana",
    matchScore: 92
  },
  {
    id: "3",
    name: "Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA)",
    description: "A program to provide assured, comprehensive and quality antenatal care, free of cost, universally to all pregnant women on the 9th of every month.",
    eligibility: "All pregnant women in their 2nd or 3rd trimesters.",
    benefits: "Free health checkups, diagnostics (ultrasound, blood tests), and counseling at government facilities.",
    category: "Maternal",
    link: "https://pmsma.nhp.gov.in/",
    matchScore: 95
  },
  {
    id: "4",
    name: "Kishori Shakti Yojana",
    description: "An initiative to improve the nutritional, health and development status of adolescent girls, promote self-development and awareness.",
    eligibility: "Adolescent girls aged 11–18 years, primarily school dropouts.",
    benefits: "Skill training, nutrition supplements, regular health checks, and referral services.",
    category: "Student",
    link: "https://wcd.nic.in/schemes/kishori-shakti-yojana",
    matchScore: 88
  }
];

export default function GovSchemesPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [age, setAge] = useState("28");
  const [pregnant, setPregnant] = useState("yes");
  const [income, setIncome] = useState("under_5l");
  const [showRecommendations, setShowRecommendations] = useState(true);

  const filtered = MOCK_SCHEMES.filter((scheme) => {
    const matchCategory = selectedCategory === "All" || scheme.category === selectedCategory;
    return matchCategory;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          Government <span className="gradient-text-hercare">Health Schemes</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Explore and find central and state-sponsored healthcare schemes designed to provide maternity benefits, health insurance, and nutrition support.
        </p>
      </div>

      {/* Profile-based AI Recommender */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 rounded-2xl border border-hercare-purple/20 bg-gradient-to-tr from-hercare-purple/5 to-hercare-pink/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-hercare-purple" />
          <span className="text-sm font-bold text-slate-800 dark:text-white">AI Scheme Matcher</span>
          <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-hercare-purple/10 text-hercare-purple">SMART</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Age</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pregnancy Status</label>
            <select
              value={pregnant}
              onChange={(e) => setPregnant(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="yes">Pregnant</option>
              <option value="no">Not Pregnant</option>
              <option value="lactating">Lactating Mother</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Annual Household Income</label>
            <select
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="under_3l">Under ₹3 Lakhs</option>
              <option value="under_5l">₹3 - ₹5 Lakhs</option>
              <option value="above_5l">Above ₹5 Lakhs</option>
            </select>
          </div>
        </div>
        <button
          onClick={() => setShowRecommendations(true)}
          className="w-full py-3 rounded-xl gradient-bg-hercare text-white font-bold text-sm shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          Find Matched Schemes
        </button>
      </motion.div>

      {/* Category Selection */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {SCHEMES_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? "gradient-bg-hercare text-white shadow-md shadow-hercare-purple/20"
                : "border border-slate-200 dark:border-slate-800 text-slate-500 hover:border-hercare-purple hover:text-hercare-purple"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Schemes Grid */}
      <div className="space-y-4">
        {filtered.map((scheme, i) => (
          <motion.div
            key={scheme.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 flex flex-col md:flex-row gap-5 justify-between items-start md:items-center"
          >
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="font-bold text-slate-800 dark:text-white text-base leading-snug">{scheme.name}</h3>
                {scheme.matchScore && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-hercare-teal/10 text-hercare-teal border border-hercare-teal/20">
                    {scheme.matchScore}% Match
                  </span>
                )}
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-hercare-purple/10 text-hercare-purple uppercase">
                  {scheme.category}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {scheme.description}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Eligibility:</span>
                  <span className="text-slate-500">{scheme.eligibility}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">Key Benefits:</span>
                  <span className="text-slate-500">{scheme.benefits}</span>
                </div>
              </div>
            </div>
            <a
              href={scheme.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full md:w-auto px-5 py-3 rounded-xl gradient-bg-hercare text-white text-xs font-bold text-center shadow-md hover:scale-[1.02] transition-all shrink-0 flex items-center justify-center gap-1"
            >
              Apply Online
              <ChevronRight className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
