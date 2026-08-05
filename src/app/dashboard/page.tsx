"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Heart,
  Activity,
  Droplet,
  Calendar,
  ChevronRight,
  Plus,
  Pill,
  Brain,
  Zap,
  TrendingUp,
  Smile,
  Moon,
  Target,
  Bell,
  ArrowRight,
  ShieldAlert,
  Stethoscope,
  BookOpen,
  FileText,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar } from "recharts";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

// ─── Helper: Health Score Ring ────────────────────────────────────────────────
function HealthScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40;
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(score), 600);
    return () => clearTimeout(timer);
  }, [score]);

  const offset = circumference - (circumference * animated) / 100;
  const color = score >= 80 ? "#14B8A6" : score >= 60 ? "#F59E0B" : "#EF4444";

  return (
    <div className="relative flex items-center justify-center h-32 w-32">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" strokeWidth="8" fill="none" stroke="rgba(124,58,237,0.1)" />
        <circle
          cx="50" cy="50" r="40" strokeWidth="8" fill="none"
          stroke="url(#healthGrad)" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.5s ease" }}
        />
        <defs>
          <linearGradient id="healthGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
      </svg>
      <div className="text-center z-10">
        <span className="text-2xl font-black text-slate-800 dark:text-white">{score}</span>
        <p className="text-[8px] font-black text-slate-400 uppercase tracking-wider">Health Score</p>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  trend,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub?: string;
  color: string;
  trend?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
        {trend && (
          <span className="text-[10px] font-bold text-hercare-teal bg-hercare-teal/10 px-2 py-1 rounded-lg">
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-black text-slate-800 dark:text-white">{value}</p>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
        {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function DashboardOverview() {
  const { user } = useAuth();
  const [liveDateTime, setLiveDateTime] = useState<Date | null>(null);
  const [waterIntake, setWaterIntake] = useState(1800);
  const [moodSelected, setMoodSelected] = useState<string | null>(null);

  useEffect(() => {
    setLiveDateTime(new Date());
    const timer = setInterval(() => setLiveDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    if (!liveDateTime) return "Hello";
    const h = liveDateTime.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    if (h < 21) return "Good evening";
    return "Good night";
  };

  const firstName = (user?.profile?.name || user?.name || "")?.split(" ")[0] || "Sakshi";

  // ─── Cycle Phase Calculator ───────────────────────────────────────────────
  const getCycleInfo = () => {
    const profile = user?.profile as any;
    const lastPeriodStr = profile?.lastPeriodDate;
    const cycleLength = Number(profile?.cycleLength) || 28;

    if (!lastPeriodStr) {
      return { day: 14, phase: "Ovulatory", emoji: "🌸", color: "text-hercare-pink", bg: "bg-hercare-pink/10", border: "border-hercare-pink/20", tip: "Set your last period date in your profile to get accurate cycle insights.", hormone: "Estrogen peaks" };
    }

    const lastPeriod = new Date(lastPeriodStr);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - lastPeriod.getTime()) / (1000 * 60 * 60 * 24));
    const cycleDay = (diffDays % cycleLength) + 1;

    if (cycleDay <= 5) {
      return { day: cycleDay, phase: "Menstrual", emoji: "🩸", color: "text-red-500", bg: "bg-red-500/10", border: "border-red-400/20", tip: "Rest & hydrate deeply. Warm compresses and iron-rich foods like spinach & lentils can ease discomfort. Gentle walks are better than intense workouts today.", hormone: "All hormones are low" };
    } else if (cycleDay <= 11) {
      return { day: cycleDay, phase: "Follicular", emoji: "🌱", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-400/20", tip: "Your energy is rising! This is the best time for new projects, strength training, and social activities. Your creativity peaks now — great time to plan goals!", hormone: "Estrogen rises" };
    } else if (cycleDay <= 16) {
      return { day: cycleDay, phase: "Ovulatory", emoji: "🌸", color: "text-hercare-pink", bg: "bg-hercare-pink/10", border: "border-hercare-pink/20", tip: "You're at your peak! High energy, confidence, and social magnetism. Ideal for high-intensity workouts, important meetings, and connecting with loved ones.", hormone: "Estrogen & LH peak" };
    } else {
      return { day: cycleDay, phase: "Luteal", emoji: "🍂", color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-400/20", tip: "Progesterone rises — your body is in rest mode. Prioritize sleep, reduce caffeine, eat magnesium-rich foods (dark chocolate, avocados), and practice gentle yoga or stretching.", hormone: "Progesterone peaks" };
    }
  };

  const cycleInfo = getCycleInfo();

  const weeklyHealthData = [
    { day: "Mon", score: 75, mood: 7, sleep: 7.5 },
    { day: "Tue", score: 78, mood: 8, sleep: 8 },
    { day: "Wed", score: 72, mood: 6, sleep: 6.5 },
    { day: "Thu", score: 80, mood: 8, sleep: 8.5 },
    { day: "Fri", score: 85, mood: 9, sleep: 7 },
    { day: "Sat", score: 88, mood: 9, sleep: 9 },
    { day: "Sun", score: 88, mood: 8, sleep: 8 },
  ];

  const medicines = [
    { name: "Iron Supplements", time: "8:00 PM", taken: false, color: "bg-hercare-purple/10 text-hercare-purple" },
    { name: "Vitamin D3", time: "Morning (Done)", taken: true, color: "bg-hercare-teal/10 text-hercare-teal" },
    { name: "Folic Acid", time: "9:00 AM (Done)", taken: true, color: "bg-hercare-pink/10 text-hercare-pink" },
  ];

  const moods = ["😔", "😐", "🙂", "😊", "🥰"];

  const quickActions = [
    { icon: Sparkles, label: "Ask AI", href: "/dashboard/ai-assistant", color: "gradient-bg-hercare text-white", shadow: "shadow-hercare-purple/25" },
    { icon: Stethoscope, label: "Find Doctor", href: "/dashboard/experts", color: "bg-hercare-teal/10 text-hercare-teal border border-hercare-teal/20", shadow: "" },
    { icon: ShieldAlert, label: "Emergency", href: "/dashboard/emergency", color: "bg-red-500/10 text-red-500 border border-red-500/20", shadow: "" },
    { icon: BookOpen, label: "Health Hub", href: "/dashboard/knowledge-hub", color: "bg-hercare-pink/10 text-hercare-pink border border-hercare-pink/20", shadow: "" },
  ];

  const waterPercent = Math.min((waterIntake / 2500) * 100, 100);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ─── Greeting Header ─── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
            {getGreeting()}, <span className="gradient-text-hercare">{firstName}</span> 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            {liveDateTime
              ? liveDateTime.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
              : "Loading..."
            }
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-hercare-purple/10 text-hercare-purple border border-hercare-purple/20">
            🌸 SheCare Member
          </span>
          <Link href="/dashboard/profile" className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-hercare-purple hover:bg-hercare-purple/10 transition-all">
            <Bell className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>

      {/* ─── AI Insight Banner ─── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative rounded-2xl p-5 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(236,72,153,0.12) 100%)",
          border: "1px solid rgba(124,58,237,0.2)",
        }}
      >
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl gradient-bg-hercare flex items-center justify-center shrink-0 shadow-lg shadow-hercare-purple/20">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-black text-hercare-purple uppercase tracking-wider mb-0.5">Today&apos;s AI Insight</p>
            <p className="text-sm font-semibold text-slate-800 dark:text-white leading-relaxed">
              <span className="font-black text-hercare-purple">{cycleInfo.phase} Phase, Day {cycleInfo.day} {cycleInfo.emoji}</span> — {cycleInfo.tip}
            </p>
          </div>
          <Link href="/dashboard/ai-assistant" className="shrink-0 p-2.5 rounded-xl gradient-bg-hercare text-white shadow-md shadow-hercare-purple/20 hover:scale-105 transition-all">
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>

      {/* ─── Quick Actions ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <Link
                href={action.href}
                className={`flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all hover:scale-[1.02] shadow-sm ${action.color} ${action.shadow}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{action.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* ─── Main Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: Health Score + Stats */}
        <div className="lg:col-span-2 space-y-5">

          {/* Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={Activity} label="Health Score" value="88" sub="Excellent" color="bg-hercare-purple/10 text-hercare-purple" trend="↑ 4%" />
            <StatCard icon={Moon} label="Sleep" value="8h 12m" sub="Last night" color="bg-indigo-500/10 text-indigo-500" trend="Optimal" />
            <StatCard icon={Smile} label="Mood" value="Happy" sub="Today" color="bg-amber-500/10 text-amber-500" />
            <StatCard icon={Target} label="Cycle Day" value={`Day ${cycleInfo.day}`} sub={`${cycleInfo.phase} Phase`} color={`${cycleInfo.bg} ${cycleInfo.color}`} />
          </div>

          {/* ─── Hormonal Cycle Tracker Widget ─── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                  <span>🩺</span> Hormonal Cycle Tracker
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Live phase based on your profile data</p>
              </div>
              <Link href="/dashboard/profile" className="text-xs font-bold text-hercare-purple hover:text-hercare-pink transition-colors">
                Update →
              </Link>
            </div>

            <div className="flex flex-col sm:flex-row gap-5 items-center">
              {/* Phase Arc Indicator */}
              <div className="relative shrink-0 flex items-center justify-center w-40 h-40">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                  {/* BG track */}
                  <circle cx="80" cy="80" r="60" fill="none" strokeWidth="12" stroke="rgba(124,58,237,0.08)" />
                  {/* Phase segments */}
                  {[
                    { phase: "Menstrual", days: 5, color: "#EF4444", offset: 0 },
                    { phase: "Follicular", days: 6, color: "#10B981", offset: 5 },
                    { phase: "Ovulatory", days: 5, color: "#EC4899", offset: 11 },
                    { phase: "Luteal", days: 12, color: "#F59E0B", offset: 16 },
                  ].map((seg) => {
                    const cycleLen = Number((user?.profile as any)?.cycleLength) || 28;
                    const circ = 2 * Math.PI * 60;
                    const segLen = (seg.days / cycleLen) * circ;
                    const segOffset = circ - ((seg.offset / cycleLen) * circ);
                    const isActive = cycleInfo.phase === seg.phase;
                    return (
                      <circle
                        key={seg.phase}
                        cx="80" cy="80" r="60"
                        fill="none"
                        strokeWidth={isActive ? 14 : 10}
                        stroke={isActive ? seg.color : seg.color + "55"}
                        strokeDasharray={`${segLen - 3} ${circ - segLen + 3}`}
                        strokeDashoffset={segOffset}
                        strokeLinecap="round"
                        style={{ filter: isActive ? `drop-shadow(0 0 6px ${seg.color}88)` : undefined, transition: "stroke-width 0.3s, stroke 0.3s" }}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
                  <span className="text-3xl">{cycleInfo.emoji}</span>
                  <p className={`text-xs font-black mt-1 ${cycleInfo.color}`}>Day {cycleInfo.day}</p>
                  <p className="text-[9px] text-slate-400 font-semibold">{cycleInfo.phase}</p>
                </div>
              </div>

              {/* Phase Info */}
              <div className="flex-1 space-y-3 w-full">
                {/* 4 Phase pills */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: "Menstrual", emoji: "🩸", days: "Days 1–5", active: cycleInfo.phase === "Menstrual", col: "text-red-500 bg-red-500/10 border-red-400/20" },
                    { name: "Follicular", emoji: "🌱", days: "Days 6–11", active: cycleInfo.phase === "Follicular", col: "text-emerald-500 bg-emerald-500/10 border-emerald-400/20" },
                    { name: "Ovulatory", emoji: "🌸", days: "Days 12–16", active: cycleInfo.phase === "Ovulatory", col: "text-hercare-pink bg-hercare-pink/10 border-hercare-pink/20" },
                    { name: "Luteal", emoji: "🍂", days: "Days 17–28", active: cycleInfo.phase === "Luteal", col: "text-amber-500 bg-amber-500/10 border-amber-400/20" },
                  ].map((p) => (
                    <div key={p.name} className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${p.active ? p.col + " shadow-sm" : "border-slate-100 dark:border-slate-800 text-slate-400"}`}>
                      <span className="text-base">{p.emoji}</span>
                      <div>
                        <p className={`text-[10px] font-black ${p.active ? "" : "text-slate-400"}`}>{p.name}</p>
                        <p className="text-[9px] text-slate-400">{p.days}</p>
                      </div>
                      {p.active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-current animate-pulse" />}
                    </div>
                  ))}
                </div>

                {/* Hormone Status */}
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${cycleInfo.border} ${cycleInfo.bg}`}>
                  <span className="text-sm">⚗️</span>
                  <div>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Hormone Status</p>
                    <p className={`text-xs font-bold ${cycleInfo.color}`}>{cycleInfo.hormone}</p>
                  </div>
                </div>

                {/* Today's Tip */}
                <div className="px-3 py-2.5 rounded-xl bg-hercare-purple/5 border border-hercare-purple/15">
                  <p className="text-[9px] text-hercare-purple font-black uppercase tracking-wider mb-1">💡 Today's Tip</p>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed">{cycleInfo.tip}</p>
                </div>
              </div>
            </div>
          </motion.div>


          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-sm">Weekly Health Trends</h3>
                <p className="text-xs text-slate-400">Last 7 days overview</p>
              </div>
              <span className="text-xs font-bold text-hercare-teal bg-hercare-teal/10 px-2.5 py-1 rounded-lg">↑ 12% vs last week</span>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={weeklyHealthData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis hide domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,10,30,0.9)",
                    border: "1px solid rgba(124,58,237,0.3)",
                    borderRadius: "12px",
                    fontSize: "11px",
                    color: "white",
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="#7C3AED" strokeWidth={2.5} fill="url(#scoreGrad)" name="Health Score" />
                <Area type="monotone" dataKey="mood" stroke="#EC4899" strokeWidth={2} fill="url(#moodGrad)" name="Mood (x10)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Upcoming Appointment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-card p-5 rounded-2xl border border-hercare-purple/20"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Upcoming Appointment</h3>
              <Link href="/dashboard/appointments" className="text-xs font-bold text-hercare-purple hover:text-hercare-pink transition-colors flex items-center gap-1">
                View All <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-hercare-purple/5 border border-hercare-purple/15">
              <div className="h-14 w-14 rounded-2xl gradient-bg-hercare flex items-center justify-center text-2xl shadow-lg shadow-hercare-purple/20 shrink-0">
                👩‍⚕️
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-800 dark:text-white text-sm">Dr. Priya Menon</p>
                <p className="text-xs text-slate-500">Gynecologist · AIIMS Delhi</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs font-bold text-hercare-purple bg-hercare-purple/10 px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Tomorrow, 3:00 PM
                  </span>
                  <span className="text-xs font-bold text-hercare-teal bg-hercare-teal/10 px-2 py-0.5 rounded-lg">Video Call</span>
                </div>
              </div>
              <button className="px-3 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shrink-0 shadow-md shadow-hercare-purple/20 hover:scale-105 transition-all">
                Join
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right: Side Widgets */}
        <div className="space-y-5">

          {/* Health Score Ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="glass-card p-5 rounded-2xl border border-hercare-purple/20 flex flex-col items-center"
          >
            <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-3">Overall Health</p>
            <HealthScoreRing score={88} />
            <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-4 border-t border-slate-200/30 dark:border-slate-800/30">
              {[
                { label: "Physical", val: 90 },
                { label: "Mental", val: 82 },
                { label: "Nutrition", val: 88 },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <p className="text-sm font-black gradient-text-hercare">{item.val}</p>
                  <p className="text-[9px] text-slate-400 font-semibold">{item.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Water Tracker */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-5 rounded-2xl border border-hercare-teal/20"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Droplet className="h-4 w-4 text-hercare-teal" />
                <span className="text-sm font-bold text-slate-800 dark:text-white">Water Intake</span>
              </div>
              <span className="text-xs font-bold text-hercare-teal">{waterIntake}ml / 2500ml</span>
            </div>
            <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${waterPercent}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #14B8A6, #7C3AED)" }}
              />
            </div>
            <div className="flex items-center gap-2">
              {[200, 350, 500].map((ml) => (
                <button
                  key={ml}
                  onClick={() => setWaterIntake(w => Math.min(w + ml, 2500))}
                  className="flex-1 py-1.5 rounded-xl text-[10px] font-bold border border-hercare-teal/30 text-hercare-teal hover:bg-hercare-teal/10 transition-all"
                >
                  +{ml}ml
                </button>
              ))}
            </div>
          </motion.div>

          {/* Mood Tracker */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-card p-5 rounded-2xl border border-amber-400/20"
          >
            <p className="text-sm font-bold text-slate-800 dark:text-white mb-3">How are you feeling today?</p>
            <div className="flex justify-between">
              {moods.map((mood, i) => (
                <button
                  key={mood}
                  onClick={() => setMoodSelected(mood)}
                  className={`text-2xl p-2 rounded-xl transition-all ${
                    moodSelected === mood
                      ? "bg-hercare-purple/20 scale-125 shadow-lg"
                      : "hover:scale-110 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
            {moodSelected && (
              <p className="text-xs text-hercare-purple font-semibold text-center mt-2 animate-fade-in">
                Mood logged! Keep going 💜
              </p>
            )}
          </motion.div>

          {/* Medicine Reminders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-5 rounded-2xl border border-hercare-pink/20"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Pill className="h-4 w-4 text-hercare-pink" />
                <span className="text-sm font-bold text-slate-800 dark:text-white">Medicine Reminders</span>
              </div>
            </div>
            <div className="space-y-2">
              {medicines.map((med) => (
                <div key={med.name} className={`flex items-center justify-between p-3 rounded-xl ${med.taken ? "opacity-50" : ""} bg-slate-50 dark:bg-slate-800/50`}>
                  <div className="flex items-center gap-2">
                    <div className={`h-6 w-6 rounded-lg text-xs flex items-center justify-center font-bold ${med.color}`}>
                      <Pill className="h-3 w-3" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{med.name}</p>
                      <p className="text-[10px] text-slate-400">{med.time}</p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                    med.taken ? "bg-hercare-teal border-hercare-teal" : "border-slate-300 dark:border-slate-600"
                  }`}>
                    {med.taken && <span className="text-white text-[8px]">✓</span>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ─── Quick Access Features ─── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        {[
          { href: "/dashboard/experts", icon: "👩‍⚕️", label: "Find Experts", sub: "500+ Verified Doctors", color: "border-hercare-purple/30" },
          { href: "/dashboard/gov-schemes", icon: "🏛️", label: "Govt Schemes", sub: "3 matched for you", color: "border-amber-400/30" },
          { href: "/dashboard/community", icon: "💬", label: "Community", sub: "Join discussions", color: "border-hercare-pink/30" },
          { href: "/dashboard/health-passport", icon: "📋", label: "Health Passport", sub: "2 new reports", color: "border-hercare-teal/30" },
        ].map((item, i) => (
          <Link
            key={item.label}
            href={item.href}
            className={`glass-card p-4 rounded-2xl flex items-center gap-3 border transition-all hover:scale-[1.02] hover:shadow-lg ${item.color}`}
          >
            <div className="text-2xl shrink-0">{item.icon}</div>
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-white">{item.label}</p>
              <p className="text-[9px] text-slate-400">{item.sub}</p>
            </div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
