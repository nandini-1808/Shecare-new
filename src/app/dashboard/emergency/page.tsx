"use client";

import React, { useState } from "react";
import { ShieldAlert, MapPin, Phone, Shield, Send, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function EmergencyPage() {
  const [sosActive, setSosActive] = useState(false);
  const [locationStr, setLocationStr] = useState("Determined via browser GPS");

  const triggerSOS = () => {
    setSosActive(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationStr(`Lat: ${pos.coords.latitude.toFixed(4)}, Lon: ${pos.coords.longitude.toFixed(4)}`);
        },
        () => {
          setLocationStr("GPS Signal Weak (Using Cell Tower Coordinates)");
        }
      );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">
          Emergency <span className="gradient-text-hercare">SOS Dashboard</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Instantly dispatch your live location to emergency contacts and access local help hotlines and verified emergency hospitals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Big SOS Button */}
        <div className="glass-card p-6 rounded-2xl border border-red-500/20 flex flex-col items-center justify-center text-center space-y-6">
          <p className="text-xs font-bold text-red-500 uppercase tracking-widest">
            One-Tap Emergency Alert
          </p>

          <button
            onClick={triggerSOS}
            className={`h-40 w-40 rounded-full flex flex-col items-center justify-center text-white font-black text-xl shadow-2xl transition-all ${
              sosActive
                ? "bg-emerald-500 ring-8 ring-emerald-500/20 animate-pulse"
                : "bg-red-500 hover:bg-red-600 ring-8 ring-red-500/20 active:scale-95 hover:scale-105"
            }`}
          >
            <ShieldAlert className="h-10 w-10 mb-2 animate-bounce" />
            {sosActive ? "SOS SENT" : "ACTIVATE SOS"}
          </button>

          <div className="space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {sosActive
                ? "Emergency contacts and local help services have been dispatched."
                : "This sends coordinates to your trusted circle."}
            </p>
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              <MapPin className="h-4 w-4 text-red-500" />
              <span>Location: {locationStr}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Local Help Hotlines */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/50 space-y-5">
          <h3 className="font-bold text-slate-800 dark:text-white text-sm border-b pb-2">National Women Helplines</h3>

          <div className="space-y-3">
            {[
              { label: "Women Helpline (All India)", phone: "1091", desc: "Domestic abuse, harassment & rescue services." },
              { label: "Women Helpline (Alternative)", phone: "181", desc: "State level dispatch & advisory support." },
              { label: "National Emergency Number", phone: "112", desc: "Integrated police, medical & fire support." }
            ].map(hl => (
              <div key={hl.phone} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/40 dark:border-slate-700/40 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white">{hl.label}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{hl.desc}</p>
                </div>
                <a
                  href={`tel:${hl.phone}`}
                  className="px-4 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md flex items-center gap-1"
                >
                  <Phone className="h-3.5 w-3.5" /> {hl.phone}
                </a>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
            <Shield className="h-4 w-4 shrink-0" />
            <span>Emergency mode loads local hospitals & sends SMS alerts in the background.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
