"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Heart,
  Brain,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  CheckCircle,
  Activity,
  Users,
  ChevronDown,
  Star,
  Zap,
  BookOpen,
  Building2,
  Phone,
  FileText,
  MessageCircle,
  Award,
  Lock,
  MapPin,
  Stethoscope,
  Baby,
  Pill,
  Leaf,
  Shield,
  Globe,
  Play,
  Plus,
  Minus,
} from "lucide-react";
import FloatingNavbar from "@/components/FloatingNavbar";
import { useAuth } from "@/context/AuthContext";
import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";

// ─── Animated Counter ───────────────────────────────────────────────────────
function StatItem({
  end,
  label,
  prefix = "",
  suffix = "",
  icon: Icon,
  color,
}: {
  end: number;
  label: string;
  prefix?: string;
  suffix?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const incrementTime = 30;
    const totalSteps = duration / incrementTime;
    const stepValue = end / totalSteps;
    const timer = setInterval(() => {
      start += stepValue;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, incrementTime);
    return () => clearInterval(timer);
  }, [inView, end]);

  return (
    <div
      ref={ref}
      className="text-center p-6 rounded-2xl glass-card hover-lift group relative overflow-hidden"
    >
      <div className={`inline-flex p-3 rounded-xl mb-3 ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight mb-1">
        {prefix}{count.toLocaleString()}{suffix}
      </p>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        {label}
      </p>
    </div>
  );
}

// ─── FAQ Accordion ───────────────────────────────────────────────────────────
const faqs = [
  {
    q: "Is HerCare AI a replacement for a doctor?",
    a: "No. HerCare AI is a supportive companion that helps you understand symptoms, navigate resources, and connect with verified doctors. It never diagnoses and always recommends professional consultation for medical decisions."
  },
  {
    q: "How are doctors verified on HerCare AI?",
    a: "Every expert listed on HerCare AI goes through a multi-step verification: government medical registration check, hospital affiliation verification, credential review, and AI Trust Score calculation based on patient reviews and experience."
  },
  {
    q: "Is my health data private and secure?",
    a: "Absolutely. All your health data is encrypted end-to-end. Your Health Passport and medical reports are stored securely. We are HIPAA-aligned and never sell your personal data to third parties."
  },
  {
    q: "Can I use HerCare AI anonymously in the community?",
    a: "Yes. The Safe Community section has a full anonymous mode. You can create a nickname and participate in discussions without revealing your identity, while all content is moderated by AI for safety."
  },
  {
    q: "What women's health topics does the AI assistant cover?",
    a: "The AI covers periods, PCOS, pregnancy, menopause, mental health, nutrition, breast health, family planning, vaccinations, and more — all from a women-first perspective."
  },
  {
    q: "Does HerCare AI support multiple languages?",
    a: "We are actively expanding language support. The platform currently works in English with Hindi, Tamil, and Telugu language resources coming soon."
  }
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="border border-slate-200/60 dark:border-hercare-purple/20 rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left bg-white/50 dark:bg-slate-900/40 hover:bg-hercare-lavender/30 dark:hover:bg-hercare-purple/5 transition-colors"
      >
        <span className="font-semibold text-sm text-slate-800 dark:text-white pr-4">{q}</span>
        <div className="shrink-0 p-1 rounded-lg bg-hercare-purple/10">
          {open ? (
            <Minus className="h-4 w-4 text-hercare-purple" />
          ) : (
            <Plus className="h-4 w-4 text-hercare-purple" />
          )}
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-white/30 dark:bg-slate-900/20">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function LandingPage() {
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState("");

  const steps = [
    { icon: Users, label: "Sign Up", desc: "Create your free HerCare AI account in under 2 minutes.", color: "from-hercare-purple to-hercare-pink" },
    { icon: Brain, label: "AI Health Assessment", desc: "Answer a few questions — the AI builds your personalized health profile.", color: "from-hercare-pink to-hercare-rose" },
    { icon: Activity, label: "Personal Dashboard", desc: "Get your wellness dashboard with cycle tracker, mood log, and health score.", color: "from-hercare-teal to-hercare-purple" },
    { icon: Stethoscope, label: "Find Verified Experts", desc: "Browse verified gynecologists, nutritionists, and mental health experts.", color: "from-hercare-purple to-hercare-teal" },
    { icon: MessageCircle, label: "Book Consultation", desc: "Book video, chat, or in-person consultations in seconds.", color: "from-hercare-pink to-hercare-teal" },
    { icon: FileText, label: "Store Medical Records", desc: "Your Health Passport securely stores all your reports and prescriptions.", color: "from-hercare-teal to-hercare-pink" },
    { icon: Sparkles, label: "Receive AI Recommendations", desc: "Get personalized health insights, scheme recommendations, and wellness tips.", color: "from-hercare-purple to-hercare-pink" },
  ];

  const whyFeatures = [
    { icon: Brain, title: "AI Symptom Analysis", desc: "Describe your symptoms in natural language. Get confidence scores, specialist suggestions, and safe next steps — never a diagnosis.", color: "bg-hercare-purple/10 text-hercare-purple border-hercare-purple/20" },
    { icon: Award, title: "Verified Experts", desc: "Every doctor and specialist is government-verified with an AI Trust Score calculated from credentials, experience, and reviews.", color: "bg-hercare-pink/10 text-hercare-pink border-hercare-pink/20" },
    { icon: Globe, title: "Government Schemes", desc: "AI recommends government health schemes based on your age, income, pregnancy status, and location — no searching required.", color: "bg-hercare-teal/10 text-hercare-teal border-hercare-teal/20" },
    { icon: Users, title: "Women's Communities", desc: "Anonymous, safe discussion groups moderated by AI. Connect with women facing similar challenges and get answers from verified experts.", color: "bg-rose-500/10 text-rose-500 border-rose-500/20" },
    { icon: ShieldAlert, title: "Emergency SOS", desc: "One-tap emergency mode with live location, nearest hospitals, women's helplines, and your emergency contacts — always ready.", color: "bg-red-500/10 text-red-500 border-red-500/20" },
    { icon: Lock, title: "Health Passport", desc: "Your encrypted digital locker for medical reports, prescriptions, lab results, and vaccination records — shareable with any doctor.", color: "bg-violet-500/10 text-violet-500 border-violet-500/20" },
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Software Engineer, 28",
      initials: "PS",
      color: "from-hercare-purple to-hercare-pink",
      text: "HerCare AI explained my PCOS diagnosis in a way no doctor ever did. The AI connected me with a verified gynecologist within minutes, and the Government Scheme finder helped me access a subsidy I didn't know existed.",
      rating: 5,
    },
    {
      name: "Ananya Reddy",
      role: "Teacher, 34",
      initials: "AR",
      color: "from-hercare-pink to-hercare-teal",
      text: "The anonymous community gave me the courage to talk about postpartum depression. I connected with a verified therapist through HerCare AI and genuinely feel supported for the first time.",
      rating: 5,
    },
    {
      name: "Kavya Nair",
      role: "College Student, 21",
      initials: "KN",
      color: "from-hercare-teal to-hercare-purple",
      text: "Being away from home, I was lost about my health. HerCare AI's emergency SOS saved me — it instantly showed the nearest verified gynecologist and women's helpline during a health scare.",
      rating: 5,
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#0a0a0f] font-sans transition-colors duration-300 overflow-x-hidden">

      {/* ─── Background Animated Blobs ─── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-hercare-purple/20 dark:bg-hercare-purple/10 blur-[120px] blob-purple" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-hercare-pink/15 dark:bg-hercare-pink/8 blur-[150px] blob-pink animation-delay-2000" />
        <div className="absolute -bottom-40 left-1/3 w-80 h-80 rounded-full bg-hercare-teal/15 dark:bg-hercare-teal/8 blur-[100px] blob-teal animation-delay-4000" />
      </div>

      <FloatingNavbar />

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 1 — HERO
      ════════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-32 pb-24 px-4 md:px-8 max-w-7xl mx-auto z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left: Text */}
          <div className="space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-hercare-purple/10 border border-hercare-purple/20 text-hercare-purple text-xs font-bold"
            >
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>AI-Powered Women's Healthcare Ecosystem</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08]"
            >
              Empowering Women with{" "}
              <span className="gradient-text-hercare">
                Trusted AI Healthcare
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed"
            >
              Get verified healthcare experts, AI-powered guidance, trusted hospitals,
              emergency support, and personalized health insights — all in one place.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                href={user ? "/dashboard" : "/signup"}
                className="flex items-center justify-center gap-2 px-7 py-4 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-lg shadow-hercare-purple/25 hover:shadow-hercare-purple/40 hover:scale-[1.03] active:scale-[0.98] transition-all"
              >
                <span>Get Started Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={user ? "/dashboard/ai-assistant" : "/login"}
                className="flex items-center justify-center gap-2 px-7 py-4 rounded-2xl border border-hercare-purple/30 dark:border-hercare-purple/40 bg-hercare-purple/5 hover:bg-hercare-purple/10 text-hercare-purple dark:text-hercare-purple-light font-bold text-sm transition-all"
              >
                <Sparkles className="h-4 w-4" />
                <span>Talk to AI</span>
              </Link>
              <a
                href="#how-it-works"
                className="flex items-center justify-center gap-2 px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              >
                <Play className="h-4 w-4" />
                <span>Live Demo</span>
              </a>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              {["HIPAA Aligned", "AI-Verified Experts", "End-to-End Encrypted", "24/7 Support"].map((badge) => (
                <div key={badge} className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <CheckCircle className="h-3.5 w-3.5 text-hercare-teal" />
                  {badge}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Floating Cards Visual */}
          <div className="relative h-[480px] flex items-center justify-center">
            {/* Center Orb */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.9, type: "spring" }}
              className="absolute z-20 h-52 w-52 rounded-full flex items-center justify-center hercare-glow"
              style={{
                background: "radial-gradient(circle at 40% 40%, rgba(124,58,237,0.25), rgba(236,72,153,0.15))",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(124,58,237,0.3)",
              }}
            >
              <div className="text-center">
                <div className="text-4xl mb-1">🌸</div>
                <span className="gradient-text-hercare font-black text-lg block">HerCare</span>
                <span className="text-xs text-slate-400 font-semibold">AI Platform</span>
              </div>
            </motion.div>

            {/* Floating Card 1 — AI Symptom */}
            <motion.div
              initial={{ x: -80, y: 60, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8, type: "spring" }}
              className="absolute top-[5%] left-[0%] glass-card p-4 rounded-2xl shadow-xl flex items-center gap-3 border-l-4 border-l-hercare-purple max-w-[200px]"
            >
              <div className="h-10 w-10 rounded-xl bg-hercare-purple/15 flex items-center justify-center shrink-0">
                <Brain className="h-5 w-5 text-hercare-purple" />
              </div>
              <div>
                <p className="text-[9px] font-black text-hercare-purple uppercase tracking-wider">AI Analysis</p>
                <p className="text-xs font-bold text-slate-800 dark:text-white">Cycle Irregularity</p>
                <p className="text-[9px] text-hercare-teal font-bold">94% Confidence</p>
              </div>
            </motion.div>

            {/* Floating Card 2 — Verified Doctor */}
            <motion.div
              initial={{ x: 80, y: -60, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8, type: "spring" }}
              className="absolute top-[5%] right-[0%] glass-card p-4 rounded-2xl shadow-xl flex items-center gap-3 border-l-4 border-l-hercare-pink max-w-[200px]"
            >
              <div className="h-10 w-10 rounded-xl bg-hercare-pink/15 flex items-center justify-center shrink-0 text-xl">
                👩‍⚕️
              </div>
              <div>
                <p className="text-[9px] font-black text-hercare-pink uppercase tracking-wider">Verified Doctor</p>
                <p className="text-xs font-bold text-slate-800 dark:text-white">Dr. Priya Menon</p>
                <p className="text-[9px] text-slate-400 font-semibold">Gynecologist · ★ 4.9</p>
              </div>
            </motion.div>

            {/* Floating Card 3 — Emergency */}
            <motion.div
              initial={{ x: -80, y: -60, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8, type: "spring" }}
              className="absolute bottom-[10%] left-[0%] glass-card p-4 rounded-2xl shadow-xl flex items-center gap-3 border-l-4 border-l-red-500 max-w-[200px]"
            >
              <div className="h-10 w-10 rounded-xl bg-red-500/15 flex items-center justify-center shrink-0 animate-pulse">
                <ShieldAlert className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-[9px] font-black text-red-500 uppercase tracking-wider">Emergency SOS</p>
                <p className="text-xs font-bold text-slate-800 dark:text-white">1091 Women's Help</p>
                <p className="text-[9px] text-slate-400 font-semibold">Always Active</p>
              </div>
            </motion.div>

            {/* Floating Card 4 — Health Score */}
            <motion.div
              initial={{ x: 80, y: 60, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8, type: "spring" }}
              className="absolute bottom-[10%] right-[0%] glass-card p-4 rounded-2xl shadow-xl flex items-center gap-3 border-l-4 border-l-hercare-teal max-w-[200px]"
            >
              <div className="h-10 w-10 rounded-xl bg-hercare-teal/15 flex items-center justify-center shrink-0">
                <Activity className="h-5 w-5 text-hercare-teal" />
              </div>
              <div>
                <p className="text-[9px] font-black text-hercare-teal uppercase tracking-wider">Health Score</p>
                <p className="text-xs font-bold text-slate-800 dark:text-white">88 / 100</p>
                <p className="text-[9px] text-hercare-teal font-bold">↑ Excellent</p>
              </div>
            </motion.div>

            {/* Floating Card 5 — Gov Scheme */}
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.8, type: "spring" }}
              className="absolute bottom-[38%] right-[-2%] glass-card p-3 rounded-xl shadow-lg flex items-center gap-2 max-w-[170px]"
            >
              <div className="h-8 w-8 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0 text-base">
                🏛️
              </div>
              <div>
                <p className="text-[8px] font-black text-amber-600 uppercase tracking-wider">AI Found</p>
                <p className="text-[10px] font-bold text-slate-800 dark:text-white">3 Govt Schemes</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ─── Stats ─── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <StatItem end={15000} label="Verified Doctors" suffix="+" icon={Stethoscope} color="bg-hercare-purple/10 text-hercare-purple" />
          <StatItem end={820} label="Hospitals" suffix="+" icon={Building2} color="bg-hercare-pink/10 text-hercare-pink" />
          <StatItem end={340} label="NGOs & Support Centers" suffix="+" icon={Heart} color="bg-rose-500/10 text-rose-500" />
          <StatItem end={200000} label="Women Empowered" suffix="+" icon={Users} color="bg-hercare-teal/10 text-hercare-teal" />
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 2 — WHY HERCARE AI?
      ════════════════════════════════════════════════════════════════════ */}
      <section id="features" className="py-24 px-4 md:px-8 bg-white/40 dark:bg-slate-950/20 border-y border-slate-200/60 dark:border-slate-900 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-3 mb-14">
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-xs font-bold text-hercare-purple uppercase tracking-widest"
            >
              Why Choose HerCare AI
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight"
            >
              Built exclusively for{" "}
              <span className="gradient-text-hercare">women's health</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm"
            >
              Every feature in HerCare AI is designed with women's unique healthcare needs at its core.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {whyFeatures.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="p-6 rounded-2xl glass-card border border-slate-200/60 dark:border-slate-800/50 group cursor-default"
                >
                  <div className={`inline-flex p-3 rounded-xl border mb-4 group-hover:scale-110 transition-transform ${feat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2 group-hover:gradient-text-hercare transition-all">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 3 — HOW IT WORKS
      ════════════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 px-4 md:px-8 scroll-mt-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-3 mb-14">
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-xs font-bold text-hercare-pink uppercase tracking-widest"
            >
              Your Journey
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight"
            >
              How{" "}
              <span className="gradient-text-hercare">HerCare AI</span>
              {" "}Works
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            {/* Step List */}
            <div className="space-y-3">
              {steps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <motion.button
                    key={step.label}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.07 }}
                    onClick={() => setActiveStep(i)}
                    className={`w-full text-left flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
                      activeStep === i
                        ? "glass-card shadow-lg border border-hercare-purple/30"
                        : "hover:bg-white/50 dark:hover:bg-slate-900/30"
                    }`}
                  >
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 text-white bg-gradient-to-br ${
                      activeStep === i ? step.color : "from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-600"
                    } transition-all duration-300`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-hercare-purple/50 uppercase tracking-wider">Step {i + 1}</span>
                      </div>
                      <p className={`font-bold text-sm ${activeStep === i ? "text-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`}>
                        {step.label}
                      </p>
                    </div>
                    {activeStep === i && (
                      <div className="h-2 w-2 rounded-full bg-hercare-purple animate-pulse" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Active Step Detail */}
            <div className="sticky top-24">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.97 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card p-8 rounded-3xl border border-hercare-purple/20 text-center"
                >
                  <div className={`h-24 w-24 rounded-3xl mx-auto mb-6 flex items-center justify-center text-white text-4xl bg-gradient-to-br ${steps[activeStep].color} shadow-2xl shadow-hercare-purple/20`}>
                    {React.createElement(steps[activeStep].icon, { className: "h-10 w-10" })}
                  </div>
                  <div className="text-xs font-black text-hercare-purple uppercase tracking-widest mb-2">
                    Step {activeStep + 1} of {steps.length}
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-4">
                    {steps[activeStep].label}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                    {steps[activeStep].desc}
                  </p>
                  <div className="flex justify-center gap-2 mt-6">
                    {steps.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveStep(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          i === activeStep ? "w-6 bg-hercare-purple" : "w-2 bg-slate-300 dark:bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 4 — FEATURES SHOWCASE
      ════════════════════════════════════════════════════════════════════ */}
      <section className="py-24 px-4 md:px-8 bg-white/40 dark:bg-slate-950/20 border-y border-slate-200/60 dark:border-slate-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-3 mb-14">
            <p className="text-xs font-bold text-hercare-teal uppercase tracking-widest">Hackathon Differentiators</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Features that set us apart
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: "🤖", title: "AI Symptom Navigator", desc: "Describe symptoms in plain language. Get structured analysis with confidence score and specialist recommendations.", tag: "AI-Powered", color: "border-hercare-purple/30 hover:border-hercare-purple" },
              { icon: "🏥", title: "Nearby Verified Resources", desc: "Instantly find verified hospitals, clinics, NGOs, and support centers near you with real-time availability.", tag: "Location-Aware", color: "border-hercare-pink/30 hover:border-hercare-pink" },
              { icon: "📋", title: "AI Medical Report Analyzer", desc: "Upload your lab report or prescription — AI explains it in simple, easy-to-understand language.", tag: "Document AI", color: "border-hercare-teal/30 hover:border-hercare-teal" },
              { icon: "🎯", title: "AI Trust Score for Doctors", desc: "Every expert gets a 0–100 AI Trust Score combining credentials, experience, and verified patient reviews.", tag: "Verification", color: "border-amber-400/30 hover:border-amber-400" },
              { icon: "🆘", title: "Emergency SOS + Location", desc: "One-tap emergency with live location sharing, women's helplines (1091, 181, 112), and emergency medical history.", tag: "Life-Saving", color: "border-red-400/30 hover:border-red-400" },
              { icon: "🏛️", title: "AI Scheme Recommender", desc: "AI scans 500+ government schemes and recommends relevant ones based on your age, health status, and location.", tag: "Govt Schemes", color: "border-violet-400/30 hover:border-violet-400" },
              { icon: "🎙️", title: "Voice-Enabled AI Assistant", desc: "Speak naturally to the AI health assistant. Perfect for accessibility and hands-free use during emergencies.", tag: "Voice AI", color: "border-hercare-purple/30 hover:border-hercare-purple" },
              { icon: "📊", title: "AI Health Journey Timeline", desc: "A beautiful visual timeline of your entire health journey — appointments, tests, medications, and milestones.", tag: "Personalized", color: "border-hercare-teal/30 hover:border-hercare-teal" },
            ].map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.02 }}
                className={`p-6 rounded-2xl glass-card flex gap-5 items-start border transition-colors duration-300 cursor-default ${feat.color}`}
              >
                <div className="text-4xl shrink-0">{feat.icon}</div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-bold text-slate-800 dark:text-white text-sm">{feat.title}</h3>
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-hercare-purple/10 text-hercare-purple uppercase tracking-wider">
                      {feat.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 5 — TESTIMONIALS
      ════════════════════════════════════════════════════════════════════ */}
      <section id="testimonials" className="py-24 px-4 md:px-8 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-3 mb-14">
            <p className="text-xs font-bold text-hercare-purple uppercase tracking-widest">Real Stories</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Women who trust HerCare AI
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
                className="p-6 rounded-2xl glass-card border border-slate-200/60 dark:border-slate-800/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex text-amber-400 mb-4 text-sm">
                    {"★".repeat(t.rating)}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                    &ldquo;{t.text}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-5 border-t border-slate-200/30 dark:border-slate-800/30 mt-5">
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center font-black text-white text-xs shrink-0`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{t.name}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 6 — FAQ
      ════════════════════════════════════════════════════════════════════ */}
      <section id="faq" className="py-24 px-4 md:px-8 bg-white/40 dark:bg-slate-950/20 border-y border-slate-200/60 dark:border-slate-900 scroll-mt-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center space-y-3 mb-14">
            <p className="text-xs font-bold text-hercare-pink uppercase tracking-widest">Common Questions</p>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="py-20 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl p-10 md:p-14 text-center overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(236,72,153,0.15) 100%)",
              border: "1px solid rgba(124,58,237,0.2)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-hercare-purple/20 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-hercare-pink/20 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-xl mx-auto space-y-5">
              <div className="text-5xl mb-2">🌸</div>
              <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                Your health. Your voice.{" "}
                <span className="gradient-text-hercare">Your HerCare.</span>
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Join 200,000+ women who trust HerCare AI for verified healthcare, AI-powered guidance, and compassionate support.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-xl shadow-hercare-purple/30 hover:scale-105 transition-all"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          SECTION 7 — FOOTER
      ════════════════════════════════════════════════════════════════════ */}
      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white/40 dark:bg-slate-950/30">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl gradient-bg-hercare flex items-center justify-center text-white font-black text-sm shadow">
                  H
                </div>
                <div>
                  <span className="font-black text-base gradient-text-hercare">HerCare AI</span>
                  <p className="text-[9px] text-slate-400 font-semibold tracking-wider">Trusted Women's Healthcare</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                AI-powered healthcare ecosystem exclusively for women. Verified experts, emergency support, and personalized care.
              </p>
              <div className="flex gap-3">
                {["Twitter", "Instagram", "LinkedIn"].map((s) => (
                  <button key={s} className="text-xs text-slate-400 hover:text-hercare-purple transition-colors font-semibold">
                    {s}
                  </button>
                ))}
              </div>
            </div>
            {/* Platform */}
            <div>
              <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-2">
                {["AI Health Assistant", "Find Experts", "Knowledge Hub", "Health Passport", "Emergency SOS"].map((l) => (
                  <li key={l}><a href="#" className="text-xs text-slate-500 hover:text-hercare-purple transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            {/* Resources */}
            <div>
              <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2">
                {["Govt Schemes", "NGO Directory", "Community", "Blog", "Research"].map((l) => (
                  <li key={l}><a href="#" className="text-xs text-slate-500 hover:text-hercare-purple transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            {/* Newsletter */}
            <div>
              <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider mb-4">Women's Health Newsletter</h4>
              <p className="text-xs text-slate-500 mb-3">Weekly wellness tips, scheme alerts, and expert advice.</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 outline-none focus:border-hercare-purple"
                />
                <button className="px-3 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold">
                  Join
                </button>
              </div>
            </div>
          </div>
          {/* Bottom bar */}
          <div className="border-t border-slate-200/50 dark:border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} HerCare AI. Trusted Women&apos;s Healthcare, Powered by AI.
            </p>
            <div className="flex gap-5">
              {["Privacy Policy", "Terms of Service", "Contact", "Support"].map((l) => (
                <a key={l} href="#" className="text-[10px] font-semibold text-slate-400 hover:text-hercare-purple transition-colors uppercase tracking-wider">
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
