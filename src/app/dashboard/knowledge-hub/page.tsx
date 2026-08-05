"use client";

import React, { useState } from "react";
import { Search, Sparkles, BookOpen, Clock, Heart, BookMarked, Video, FileText, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface Resource {
  id: string;
  title: string;
  category: string;
  type: "article" | "video" | "guide" | "infographic";
  readTime: string;
  excerpt: string;
  emoji: string;
  tags: string[];
}

const KNOWLEDGE_CATEGORIES = [
  "All",
  "Periods",
  "Pregnancy",
  "PCOS",
  "Nutrition",
  "Mental Health",
  "Menopause",
  "Breast Health",
  "Vaccination",
  "Family Planning"
];

const MOCK_RESOURCES: Resource[] = [
  {
    id: "1",
    title: "Understanding PCOS: Hormones, Symptoms & Life Changes",
    category: "PCOS",
    type: "guide",
    readTime: "8 min read",
    excerpt: "Learn how polycystic ovary syndrome affects your hormone levels, cycle regularity, and practical changes you can make today to regain balance.",
    emoji: "🔬",
    tags: ["PCOS", "Hormones", "Lifestyle"]
  },
  {
    id: "2",
    title: "First Trimester Pregnancy Guide: What to Expect & Nutrition Tips",
    category: "Pregnancy",
    type: "article",
    readTime: "6 min read",
    excerpt: "Your body undergoes massive transitions during the first 12 weeks. Learn key nutrients, dealing with morning sickness, and when to call your OB/GYN.",
    emoji: "🤰",
    tags: ["Pregnancy", "First Trimester", "Nutrition"]
  },
  {
    id: "3",
    title: "Managing Period Pain: Scientifically Proven Remedies",
    category: "Periods",
    type: "article",
    readTime: "5 min read",
    excerpt: "Dysmenorrhea affects millions. Discover the difference between primary and secondary cramping and effective warm compress, dietary, and supplement solutions.",
    emoji: "🩸",
    tags: ["Periods", "Cramping", "Wellness"]
  },
  {
    id: "4",
    title: "Mindfulness & Anxiety Coping Methods for Modern Women",
    category: "Mental Health",
    type: "video",
    readTime: "12 min watch",
    excerpt: "Guided breathwork, progressive muscle relaxation, and cognitive reappraisal exercises tailored specifically to high-stress occupational demands.",
    emoji: "🧠",
    tags: ["Mental Health", "Anxiety", "Meditation"]
  },
  {
    id: "5",
    title: "Hormone-Balancing Foods: A Nutritionist's Core Recommendations",
    category: "Nutrition",
    type: "infographic",
    readTime: "3 min read",
    excerpt: "A visual guide to healthy fats, fiber-rich seeds (seed cycling), and cruciferous vegetables that promote safe estrogen metabolism.",
    emoji: "🥗",
    tags: ["Nutrition", "Estrogen", "Seed Cycling"]
  },
  {
    id: "6",
    title: "Navigating Menopause: Sleep, Hot Flashes & Bone Health",
    category: "Menopause",
    type: "guide",
    readTime: "10 min read",
    excerpt: "As estrogen levels change, bone density and vasodilation require proactive maintenance. Explore hormone therapy risks, calcium needs, and strength training benefits.",
    emoji: "🌡️",
    tags: ["Menopause", "Aging", "Bone Health"]
  }
];

export default function KnowledgeHubPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [aiSearchQuery, setAiSearchQuery] = useState("");

  const filtered = MOCK_RESOURCES.filter((res) => {
    const matchSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCategory = selectedCategory === "All" || res.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          Women Health <span className="gradient-text-hercare">Knowledge Hub</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Explore medical-grade articles, video guides, and interactive visual aids verified by our clinical advisory board.
        </p>
      </div>

      {/* AI Search Assistant */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5 rounded-2xl border border-hercare-purple/20"
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-hercare-purple" />
          <span className="text-sm font-bold text-slate-800 dark:text-white">AI Resource Finder</span>
          <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-hercare-purple/10 text-hercare-purple">ONLINE</span>
        </div>
        <div className="flex gap-2">
          <input
            value={aiSearchQuery}
            onChange={(e) => setAiSearchQuery(e.target.value)}
            placeholder="Ask HerCare AI: 'Explain seed cycling' or 'Show breast self-examination steps'"
            className="flex-1 px-4 py-3 rounded-xl border border-hercare-purple/20 bg-hercare-purple/5 text-sm text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple transition-all"
          />
          <button className="px-5 py-3 rounded-xl gradient-bg-hercare text-white font-bold text-sm shadow-md shadow-hercare-purple/20 hover:scale-[1.02] transition-all flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Analyze Query
          </button>
        </div>
      </motion.div>

      {/* Filter Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search articles, topics, guides, tags..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple transition-all"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {KNOWLEDGE_CATEGORIES.map((cat) => (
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

      {/* Resources Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((res, i) => {
          return (
            <motion.div
              key={res.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 flex flex-col justify-between hover:border-hercare-purple/35 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-3xl">{res.emoji}</div>
                  <span className="text-[9px] font-black px-2 py-1 rounded-md bg-hercare-purple/10 text-hercare-purple uppercase tracking-wider">
                    {res.type}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white text-base leading-snug mb-2 hover:text-hercare-purple transition-colors cursor-pointer">
                  {res.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {res.excerpt}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {res.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200/30 dark:border-slate-800/30">
                  <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {res.readTime}
                  </span>
                  <button className="text-xs font-bold text-hercare-purple hover:text-hercare-pink flex items-center gap-1 transition-colors">
                    Read Article <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
