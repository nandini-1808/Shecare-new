"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Eye, EyeOff, CheckCircle, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseConfigured } from "@/lib/firebaseClient";

function PasswordStrengthBar({ password }: { password: string }) {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const strength = getStrength();
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "bg-red-500", "bg-amber-500", "bg-hercare-teal", "bg-green-500"];
  const textColors = ["", "text-red-500", "text-amber-500", "text-hercare-teal", "text-green-500"];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= strength ? colors[strength] : "bg-slate-200 dark:bg-slate-700"
            }`}
          />
        ))}
      </div>
      {strength > 0 && (
        <p className={`text-[10px] font-bold ${textColors[strength]}`}>
          {labels[strength]} password
        </p>
      )}
    </div>
  );
}

export default function SignupPage() {
  const { signup, loginWithGoogle } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignup = async () => {
    setError("");
    
    let popup: Window | null = null;
    if (!isFirebaseConfigured) {
      const width = 500;
      const height = 600;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      popup = window.open(
        "/login/google-popup",
        "GoogleSignInPopup",
        `width=${width},height=${height},left=${left},top=${top},scrollbars=yes`
      );
      if (!popup) {
        setError("Popup blocked! Please allow popups for this site.");
        return;
      }
    }

    setIsGoogleLoading(true);
    const result = await loginWithGoogle(popup);
    if (!result.success) {
      setError(result.error || "Google sign in failed.");
    }
    setIsGoogleLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) { setError("Please agree to the terms."); return; }
    setError("");
    setIsLoading(true);
    const result = await signup(email, password, name);
    if (!result.success) {
      setError(result.error || "Signup failed. Please try again.");
    }
    setIsLoading(false);
  };

  const benefits = [
    "Free AI Health Assessment",
    "Verified Doctor Marketplace",
    "Health Passport (Digital Records)",
    "Emergency SOS Always Active",
    "Government Scheme Recommendations",
    "Anonymous Women's Community",
  ];

  return (
    <div className="min-h-screen flex">
      {/* ─── Left Panel — Benefits ─── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
        style={{
          background: "linear-gradient(135deg, #1E1B4B 0%, #4C1D95 30%, #7C3AED 65%, #EC4899 100%)",
        }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-5%] right-[-5%] w-80 h-80 rounded-full bg-white/10 blur-3xl animate-blob" />
          <div className="absolute bottom-[10%] left-[-5%] w-64 h-64 rounded-full bg-hercare-pink/20 blur-3xl animate-blob animation-delay-4000" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <span className="text-white font-black text-lg">H</span>
          </div>
          <div>
            <span className="text-white font-black text-xl">HerCare AI</span>
            <p className="text-white/60 text-[10px] uppercase tracking-widest font-semibold">Trusted Women&apos;s Healthcare</p>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <div className="text-5xl mb-4">💜</div>
            <h2 className="text-4xl font-black text-white leading-tight mb-3">
              Everything you need for your health journey.
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-sm">
              Join 200,000+ women who trust HerCare AI for verified healthcare, AI guidance, and community support.
            </p>
          </div>

          <div className="space-y-3">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-3">
                <div className="h-5 w-5 rounded-full bg-hercare-teal/30 border border-hercare-teal/50 flex items-center justify-center shrink-0">
                  <Check className="h-3 w-3 text-hercare-teal-light" />
                </div>
                <span className="text-white/80 text-sm font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-white/40 text-xs">No credit card required · Free forever plan available</p>
        </div>
      </div>

      {/* ─── Right Panel — Form ─── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-slate-50 dark:bg-[#0a0a0f] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-7 py-8"
        >
          <div className="lg:hidden flex items-center gap-2 mb-2">
            <div className="h-9 w-9 rounded-xl gradient-bg-hercare flex items-center justify-center">
              <span className="text-white font-black">H</span>
            </div>
            <span className="font-black text-xl gradient-text-hercare">HerCare AI</span>
          </div>

          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">Create your account</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
              Start your women&apos;s healthcare journey today.
            </p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSignup} className="space-y-5">
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Sharma"
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple focus:ring-2 focus:ring-hercare-purple/20 transition-all"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple focus:ring-2 focus:ring-hercare-purple/20 transition-all"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full px-4 py-3.5 pr-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-hercare-purple focus:ring-2 focus:ring-hercare-purple/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-hercare-purple transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <PasswordStrengthBar password={password} />
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => setAgreed(!agreed)}
                className={`mt-0.5 h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                  agreed
                    ? "gradient-bg-hercare border-hercare-purple"
                    : "border-slate-300 dark:border-slate-700"
                }`}
              >
                {agreed && <CheckCircle className="h-3.5 w-3.5 text-white" />}
              </button>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                I agree to HerCare AI&apos;s{" "}
                <Link href="/terms" className="text-hercare-purple font-semibold hover:text-hercare-pink">Terms of Service</Link>
                {" "}and{" "}
                <Link href="/privacy" className="text-hercare-purple font-semibold hover:text-hercare-pink">Privacy Policy</Link>.
                I understand my health data is encrypted and never sold.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-lg shadow-hercare-purple/25 hover:shadow-hercare-purple/40 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account...
                </span>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Create My HerCare Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
            <span className="text-xs text-slate-400 font-semibold">or</span>
            <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
          </div>

          {/* Google */}
          <button 
            type="button"
            onClick={handleGoogleSignup}
            disabled={isLoading || isGoogleLoading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-white font-semibold text-sm disabled:opacity-50"
          >
            {isGoogleLoading ? (
              <div className="h-5 w-5 border-2 border-slate-300 border-t-hercare-purple rounded-full animate-spin" />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            {isGoogleLoading ? "Signing in..." : "Sign up with Google"}
          </button>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-hercare-purple hover:text-hercare-pink transition-colors">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
