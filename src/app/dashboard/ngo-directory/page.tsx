"use client";

import React, { useState } from "react";
import { Search, MapPin, Phone, Globe, Shield, Heart, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

interface NGO {
  id: string;
  name: string;
  description: string;
  services: string[];
  location: string;
  phone: string;
  website: string;
  verified: boolean;
  category: "Shelter" | "Legal Help" | "Counselling" | "Medical Aid";
}

const NGO_CATEGORIES = ["All", "Shelter", "Legal Help", "Counselling", "Medical Aid"];

const MOCK_NGOS: NGO[] = [
  {
    id: "1",
    name: "SNEHA (Society for Nutrition, Education and Health Action)",
    description: "SNEHA works on improving maternal and child health, prevention of violence against women, and sexual and reproductive health in vulnerable urban communities.",
    services: ["Crisis Counselling", "Maternal Health Support", "Sexual Health Advocacy"],
    location: "Mumbai, Maharashtra",
    phone: "+91 98330 00000",
    website: "https://snehamumbai.org/",
    verified: true,
    category: "Counselling"
  },
  {
    id: "2",
    name: "Majlis Legal Centre",
    description: "Majlis provides social and legal support to women and children victims of domestic violence and sexual assault, helping them navigate the justice system.",
    services: ["Legal Advice", "Court Representation", "Gender Sensitization"],
    location: "Mumbai, Maharashtra",
    phone: "+91 22 2666 0000",
    website: "https://majlislegal.org/",
    verified: true,
    category: "Legal Help"
  },
  {
    id: "3",
    name: "Sayodhya Women's Shelter",
    description: "Sayodhya provides safe, short-stay shelter homes for women in distress, along with mental health counseling and vocational skill training.",
    services: ["Temporary Housing", "Vocational Training", "Trauma Counselling"],
    location: "Hyderabad, Telangana",
    phone: "+91 40 2700 0000",
    website: "https://sayodhya.org/",
    verified: true,
    category: "Shelter"
  },
  {
    id: "4",
    name: "AASRA Foundation",
    description: "A 24/7 suicide prevention helpline and mental health support center providing anonymous crisis intervention and active listening services.",
    services: ["24/7 Crisis Intervention", "Mental Health Counselling", "Support Groups"],
    location: "Navi Mumbai, Maharashtra",
    phone: "+91 98204 66726",
    website: "http://www.aasra.info/",
    verified: true,
    category: "Counselling"
  }
];

export default function NgoDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered = MOCK_NGOS.filter((ngo) => {
    const matchSearch = ngo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ngo.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ngo.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory === "All" || ngo.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          Verified <span className="gradient-text-hercare">NGO Directory</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Access shelter homes, legal aid societies, crisis counseling networks, and medical rescue foundations committed to women's safety.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by NGO name, city, state, services..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple transition-all"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {NGO_CATEGORIES.map((cat) => (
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

      {/* NGO List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((ngo, i) => (
          <motion.div
            key={ngo.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 flex flex-col justify-between hover:border-hercare-purple/30 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-800 dark:text-white text-base leading-snug">{ngo.name}</h3>
                  {ngo.verified && (
                    <div className="flex items-center text-hercare-teal shrink-0" title="Verified NGO">
                      <Shield className="h-4 w-4" />
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-hercare-purple/10 text-hercare-purple uppercase tracking-wider shrink-0">
                  {ngo.category}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {ngo.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {ngo.services.map(service => (
                  <span key={service} className="text-[9px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {service}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200/30 dark:border-slate-800/30 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{ngo.location}</span>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                {ngo.phone && (
                  <a href={`tel:${ngo.phone}`} className="flex items-center gap-1 text-slate-600 hover:text-hercare-purple">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                )}
                {ngo.website && (
                  <a href={ngo.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-slate-600 hover:text-hercare-purple">
                    <Globe className="h-3.5 w-3.5" /> Website
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
