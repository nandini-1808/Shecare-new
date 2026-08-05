"use client";

import React, { useState } from "react";
import { Calendar, Clock, Video, MessageSquare, ChevronRight, X, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface Appointment {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  type: "Video" | "Chat" | "In-person";
  status: "Scheduled" | "Completed" | "Cancelled";
}

const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: "1",
    doctorName: "Dr. Priya Menon",
    specialty: "Gynecologist",
    date: "2026-07-15",
    time: "3:00 PM",
    type: "Video",
    status: "Scheduled"
  },
  {
    id: "2",
    doctorName: "Dr. Anita Sharma",
    specialty: "PCOS Specialist",
    date: "2026-07-22",
    time: "11:30 AM",
    type: "Chat",
    status: "Scheduled"
  }
];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);

  const handleCancel = (id: string) => {
    if (window.confirm("Are you sure you want to cancel this consultation?")) {
      setAppointments(appointments.map(app => {
        if (app.id === id) return { ...app, status: "Cancelled" };
        return app;
      }));
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          My <span className="gradient-text-hercare">Consultations</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Manage upcoming video conferences, chat sessions, clinic checkups, and review past healthcare sessions.
        </p>
      </div>

      {/* Appointment List */}
      <div className="space-y-4">
        {appointments.map((app, i) => (
          <motion.div
            key={app.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`glass-card p-5 rounded-2xl border ${
              app.status === "Cancelled" ? "opacity-50 border-slate-200" : "border-slate-200/60 dark:border-slate-800/50"
            } flex flex-col md:flex-row gap-4 justify-between items-start md:items-center`}
          >
            <div className="flex gap-4">
              <div className="h-12 w-12 rounded-xl gradient-bg-hercare text-white flex items-center justify-center text-2xl shrink-0">
                👩‍⚕️
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">{app.doctorName}</h3>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase ${
                    app.status === "Scheduled" ? "bg-hercare-purple/10 text-hercare-purple" : "bg-slate-200 text-slate-400"
                  }`}>
                    {app.status}
                  </span>
                </div>
                <p className="text-xs text-hercare-purple font-semibold">{app.specialty}</p>

                <div className="flex items-center gap-3 mt-2 flex-wrap text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {app.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {app.time}
                  </span>
                  <span className="font-bold text-hercare-teal">
                    Type: {app.type}
                  </span>
                </div>
              </div>
            </div>

            {app.status === "Scheduled" && (
              <div className="flex items-center gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800 shrink-0">
                <button
                  onClick={() => handleCancel(app.id)}
                  className="flex-1 md:flex-initial flex items-center justify-center gap-1 px-4 py-2 rounded-xl border border-red-200 text-red-500 hover:bg-red-500/10 text-xs font-bold"
                >
                  <X className="h-3.5 w-3.5" /> Cancel Consultation
                </button>
                <button
                  onClick={() => alert("Launching secure encrypted video conference room...")}
                  className="flex-1 md:flex-initial flex items-center justify-center gap-1 px-4 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md"
                >
                  Join Meeting
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
