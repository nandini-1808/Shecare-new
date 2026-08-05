"use client";

import React, { useState, useEffect } from "react";
import { Search, Star, MapPin, Clock, Award, Shield, ChevronRight, Sparkles, X, Calendar, CheckCircle, Video, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  location: string;
  experience: number;
  rating: number;
  reviews: number;
  aiTrustScore: number;
  languages: string[];
  availableOnline: boolean;
  fee: number;
  emoji: string;
  verified: boolean;
  nextSlot: string;
}

const MOCK_DOCTORS: Doctor[] = [
  { id: "1", name: "Dr. Priya Menon", specialty: "Gynecologist", hospital: "AIIMS Delhi", location: "Delhi", experience: 15, rating: 4.9, reviews: 1240, aiTrustScore: 97, languages: ["English", "Hindi", "Malayalam"], availableOnline: true, fee: 800, emoji: "👩‍⚕️", verified: true, nextSlot: "Today, 3 PM" },
  { id: "2", name: "Dr. Anita Sharma", specialty: "PCOS Specialist", hospital: "Fortis Hospital", location: "Mumbai", experience: 12, rating: 4.8, reviews: 890, aiTrustScore: 94, languages: ["English", "Hindi", "Gujarati"], availableOnline: true, fee: 1200, emoji: "👩‍⚕️", verified: true, nextSlot: "Tomorrow, 10 AM" },
  { id: "3", name: "Dr. Kavitha Rao", specialty: "Mental Health Expert", hospital: "Apollo Hospital", location: "Bangalore", experience: 10, rating: 4.9, reviews: 650, aiTrustScore: 96, languages: ["English", "Kannada", "Telugu"], availableOnline: true, fee: 1000, emoji: "🧑‍⚕️", verified: true, nextSlot: "Today, 5 PM" },
  { id: "4", name: "Dr. Sunita Patel", specialty: "Nutritionist", hospital: "Nanavati Hospital", location: "Mumbai", experience: 8, rating: 4.7, reviews: 420, aiTrustScore: 91, languages: ["English", "Hindi", "Gujarati"], availableOnline: true, fee: 600, emoji: "👩‍⚕️", verified: true, nextSlot: "Tomorrow, 2 PM" },
  { id: "5", name: "Dr. Meera Krishnan", specialty: "Dermatologist", hospital: "CMC Vellore", location: "Vellore", experience: 18, rating: 4.8, reviews: 1050, aiTrustScore: 95, languages: ["English", "Tamil", "Hindi"], availableOnline: false, fee: 1500, emoji: "👩‍⚕️", verified: true, nextSlot: "Mon, 11 AM" },
  { id: "6", name: "Dr. Ritu Singh", specialty: "Pregnancy & Obstetrics", hospital: "Safdarjung Hospital", location: "Delhi", experience: 20, rating: 4.9, reviews: 2100, aiTrustScore: 98, languages: ["English", "Hindi", "Punjabi"], availableOnline: true, fee: 900, emoji: "👩‍⚕️", verified: true, nextSlot: "Today, 4 PM" },
];

const SPECIALTIES = ["All", "Gynecologist", "PCOS Specialist", "Mental Health Expert", "Nutritionist", "Dermatologist", "Pregnancy & Obstetrics"];
const TIME_SLOTS = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"];

function AITrustBadge({ score }: { score: number }) {
  const color = score >= 95 ? "text-hercare-teal bg-hercare-teal/10 border-hercare-teal/30" :
                score >= 85 ? "text-amber-600 bg-amber-500/10 border-amber-400/30" :
                "text-red-500 bg-red-500/10 border-red-400/30";
  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-black ${color}`}>
      <Sparkles className="h-3 w-3" />
      AI Trust {score}
    </div>
  );
}

// ─── Booking Modal ────────────────────────────────────────────────────────────
function BookingModal({ doctor, onClose }: { doctor: Doctor; onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1=details, 2=confirm, 3=success
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [consultType, setConsultType] = useState<"video" | "clinic">(doctor.availableOnline ? "video" : "clinic");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Generate next 7 days as selectable dates
  const dateOptions = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      value: d.toISOString().split("T")[0],
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
    };
  });

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) {
      setError("Please select a date and time slot.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const token = localStorage.getItem("shecare_token");
      const res = await fetch("/api/dashboard/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          doctorId: doctor.id,
          date: selectedDate,
          time: selectedTime,
          type: consultType === "video" ? "video" : "in-person",
          notes: notes || `Appointment with ${doctor.name}`,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Booking failed. Please try again.");
      }
      setStep(3);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="w-full max-w-lg glass-card rounded-3xl border border-slate-200/60 dark:border-slate-800/50 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative p-6 border-b border-slate-100 dark:border-slate-800/60"
          style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(236,72,153,0.08) 100%)" }}
        >
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            <X className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl gradient-bg-hercare flex items-center justify-center text-2xl shadow-lg shrink-0">
              {doctor.emoji}
            </div>
            <div>
              <h2 className="font-black text-slate-800 dark:text-white text-lg">{doctor.name}</h2>
              <p className="text-xs text-hercare-purple font-semibold">{doctor.specialty} · {doctor.hospital}</p>
              <div className="flex items-center gap-2 mt-1">
                <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{doctor.rating} ({doctor.reviews} reviews)</span>
              </div>
            </div>
          </div>
          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-1.5 rounded-full transition-all ${s <= step ? "gradient-bg-hercare flex-1" : "bg-slate-200 dark:bg-slate-700 flex-1"}`} />
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Step 1: Booking Details */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Choose Consultation Type</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setConsultType("video")}
                    disabled={!doctor.availableOnline}
                    className={`flex items-center gap-2 p-3 rounded-xl border transition-all text-sm font-bold ${consultType === "video" ? "border-hercare-purple gradient-bg-hercare text-white shadow-md" : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-hercare-purple"} disabled:opacity-40 disabled:cursor-not-allowed`}
                  >
                    <Video className="h-4 w-4" /> Video Call
                  </button>
                  <button
                    onClick={() => setConsultType("clinic")}
                    className={`flex items-center gap-2 p-3 rounded-xl border transition-all text-sm font-bold ${consultType === "clinic" ? "border-hercare-purple gradient-bg-hercare text-white shadow-md" : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-hercare-purple"}`}
                  >
                    <Users className="h-4 w-4" /> Clinic Visit
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Select Date</p>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {dateOptions.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => setSelectedDate(d.value)}
                      className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${selectedDate === d.value ? "gradient-bg-hercare text-white border-transparent shadow-md" : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-hercare-purple"}`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Select Time Slot</p>
                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${selectedTime === t ? "gradient-bg-hercare text-white border-transparent shadow-md" : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-hercare-purple"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Symptoms / Notes (Optional)</p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Briefly describe your symptoms or reason for consultation..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple resize-none transition-all"
                />
              </div>

              {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

              <button
                onClick={() => {
                  if (!selectedDate || !selectedTime) { setError("Please select a date and time slot."); return; }
                  setError(""); setStep(2);
                }}
                className="w-full py-3.5 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all"
              >
                Review Booking →
              </button>
            </div>
          )}

          {/* Step 2: Confirm */}
          {step === 2 && (
            <div className="space-y-5">
              <h3 className="text-base font-black text-slate-800 dark:text-white">Confirm Your Appointment</h3>

              <div className="space-y-3 p-4 rounded-2xl bg-hercare-purple/5 border border-hercare-purple/15">
                {[
                  { label: "Doctor", value: doctor.name },
                  { label: "Specialty", value: doctor.specialty },
                  { label: "Date", value: dateOptions.find((d) => d.value === selectedDate)?.label || selectedDate },
                  { label: "Time", value: selectedTime },
                  { label: "Type", value: consultType === "video" ? "📹 Video Call" : "🏥 Clinic Visit" },
                  { label: "Fee", value: `₹${doctor.fee}` },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 text-xs font-semibold">{row.label}</span>
                    <span className="font-bold text-slate-800 dark:text-white text-xs">{row.value}</span>
                  </div>
                ))}
                {notes && (
                  <div className="pt-2 border-t border-hercare-purple/10">
                    <p className="text-[10px] text-slate-400 font-semibold">Notes</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{notes}</p>
                  </div>
                )}
              </div>

              {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={handleBook}
                  disabled={loading}
                  className="flex-[2] py-3.5 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60"
                >
                  {loading ? "Booking..." : "Confirm & Book 🎉"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="text-center py-4 space-y-4">
              <div className="h-20 w-20 bg-green-500/10 border-2 border-green-500/30 text-green-500 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white">Appointment Booked! 🎉</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your appointment with <strong className="text-hercare-purple">{doctor.name}</strong> on <strong>{dateOptions.find(d => d.value === selectedDate)?.label}</strong> at <strong>{selectedTime}</strong> has been confirmed and saved to your account.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-white font-bold text-sm transition-all"
                >
                  Close
                </button>
                <Link
                  href="/dashboard/appointments"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl gradient-bg-hercare text-white font-bold text-sm text-center shadow-md transition-all"
                >
                  View Appointments →
                </Link>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ExpertsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);

  useEffect(() => {
    fetch("/api/static/doctors")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped = data.map((d: any) => ({
            ...d,
            emoji: "👩‍⚕️",
            reviews: d.reviewCount || 10,
            fee: d.consultationFee || 500,
            nextSlot: "Today, 3 PM"
          }));
          setDoctors(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = doctors.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.hospital.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSpecialty = selectedSpecialty === "All" || d.specialty === selectedSpecialty;
    const matchOnline = !onlineOnly || d.availableOnline;
    return matchSearch && matchSpecialty && matchOnline;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          Find <span className="gradient-text-hercare">Verified Experts</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          All doctors are government-verified with AI Trust Scores based on credentials and patient reviews.
        </p>
      </div>

      {/* AI Smart Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5 rounded-2xl border border-hercare-purple/20"
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-hercare-purple" />
          <span className="text-sm font-bold text-slate-800 dark:text-white">AI Smart Search</span>
          <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-hercare-purple/10 text-hercare-purple">BETA</span>
        </div>
        <div className="flex gap-2">
          <input
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder='Try: "I have irregular periods" or "PCOS doctor near Delhi"'
            className="flex-1 px-4 py-3 rounded-xl border border-hercare-purple/20 bg-hercare-purple/5 text-sm text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple transition-all"
          />
          <button className="px-5 py-3 rounded-xl gradient-bg-hercare text-white font-bold text-sm shadow-md shadow-hercare-purple/20 hover:scale-[1.02] transition-all flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Search
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">
          AI will instantly match doctors, resources, and specialists based on your symptoms
        </p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search doctors, hospitals..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple transition-all"
          />
        </div>
        <button
          onClick={() => setOnlineOnly(!onlineOnly)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
            onlineOnly
              ? "gradient-bg-hercare text-white border-transparent shadow-md"
              : "border-slate-200 dark:border-slate-800 text-slate-500 hover:border-hercare-purple"
          }`}
        >
          Online Only
        </button>
      </div>

      {/* Specialty Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {SPECIALTIES.map((s) => (
          <button
            key={s}
            onClick={() => setSelectedSpecialty(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedSpecialty === s
                ? "gradient-bg-hercare text-white shadow-md shadow-hercare-purple/20"
                : "border border-slate-200 dark:border-slate-800 text-slate-500 hover:border-hercare-purple hover:text-hercare-purple"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Results count */}
      <p className="text-xs text-slate-400 font-semibold">{filtered.length} verified experts found</p>

      {/* Doctor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((doc, i) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -4 }}
            className="glass-card p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 hover:border-hercare-purple/30 transition-all"
          >
            {/* Top row */}
            <div className="flex items-start gap-4 mb-4">
              <div className="h-16 w-16 rounded-2xl gradient-bg-hercare flex items-center justify-center text-3xl shadow-lg shadow-hercare-purple/20 shrink-0">
                {doc.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">{doc.name}</h3>
                  {doc.verified && (
                    <div className="flex items-center gap-0.5 text-hercare-teal">
                      <Shield className="h-3.5 w-3.5" />
                      <span className="text-[9px] font-black">Verified</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-hercare-purple font-semibold">{doc.specialty}</p>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3" /> {doc.hospital}, {doc.location}
                </p>
              </div>
              <AITrustBadge score={doc.aiTrustScore} />
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{doc.rating}</span>
                <span className="text-[10px] text-slate-400">({doc.reviews})</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Award className="h-3.5 w-3.5" />
                {doc.experience}y exp
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {doc.nextSlot}
              </div>
            </div>

            {/* Languages */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {doc.languages.map(lang => (
                <span key={lang} className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {lang}
                </span>
              ))}
              {doc.availableOnline && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-hercare-teal/10 text-hercare-teal border border-hercare-teal/20">
                  📹 Online Available
                </span>
              )}
            </div>

            {/* CTA */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400">Consultation Fee</p>
                <p className="font-black text-slate-800 dark:text-white text-sm">₹{doc.fee}</p>
              </div>
              <button
                onClick={() => setBookingDoctor(doc)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md shadow-hercare-purple/20 hover:scale-[1.02] transition-all"
              >
                Book Now
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingDoctor && (
          <BookingModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
