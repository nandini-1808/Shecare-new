"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Eye, EyeOff, Heart, Shield, Brain, Activity, Lock, X, KeyRound, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseConfigured } from "@/lib/firebaseClient";

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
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
      setError(result.error || "Google login failed.");
    }
    setIsGoogleLoading(false);
  };

  // Forgot Password States
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1 = Verify Email, 2 = Set Password, 3 = Success
  const [resetEmail, setResetEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    const result = await login(email, password);
    if (!result.success) {
      setError(result.error || "Login failed. Please try again.");
    }
    setIsLoading(false);
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    setResetLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Account verification failed.");
      }
      setResetStep(2);
    } catch (err: any) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    if (resetPassword !== resetConfirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    if (resetPassword.length < 6) {
      setResetError("Password must be at least 6 characters long.");
      return;
    }
    setResetLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, password: resetPassword }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Password reset failed.");
      }
      setEmail(resetEmail); // prefill email in login form
      setResetStep(3);
    } catch (err: any) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  };

  const closeResetModal = () => {
    setIsResetOpen(false);
    setResetStep(1);
    setResetEmail("");
    setResetPassword("");
    setResetConfirmPassword("");
    setResetError("");
  };

  const features = [
    { icon: Brain, text: "AI Symptom Analysis" },
    { icon: Shield, text: "Verified Experts" },
    { icon: Activity, text: "Health Passport" },
    { icon: Heart, text: "Emergency SOS" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* ─── Left Panel — Illustration ─── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
        style={{
          background: "linear-gradient(135deg, #4C1D95 0%, #7C3AED 40%, #EC4899 80%, #BE185D 100%)",
        }}
      >
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full bg-white/10 blur-3xl animate-blob" />
          <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full bg-hercare-pink/30 blur-3xl animate-blob animation-delay-2000" />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <span className="text-white font-black text-lg">S</span>
          </div>
          <div>
            <span className="text-white font-black text-xl">SheCare AI</span>
            <p className="text-white/60 text-[10px] uppercase tracking-widest font-semibold">Trusted Women's Healthcare</p>
          </div>
        </div>

        {/* Hero Text */}
        <div className="relative z-10 space-y-6">
          <div className="text-5xl">🌸</div>
          <h2 className="text-4xl font-black text-white leading-tight">
            Your health journey starts here.
          </h2>
          <p className="text-white/70 text-base leading-relaxed max-w-sm">
            Connect with verified women's healthcare experts, get AI-powered guidance, and access emergency support — all in one place.
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap gap-3">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white text-xs font-semibold">
                <Icon className="h-3.5 w-3.5 text-hercare-pink-light" />
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom trust */}
        <div className="relative z-10">
          <p className="text-white/50 text-xs">
            Trusted by 200,000+ women across India
          </p>
        </div>
      </div>

      {/* ─── Right Panel — Form ─── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-slate-50 dark:bg-[#0a0a0f]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-2">
            <div className="h-9 w-9 rounded-xl gradient-bg-hercare flex items-center justify-center">
              <span className="text-white font-black">S</span>
            </div>
            <span className="font-black text-xl gradient-text-hercare">SheCare AI</span>
          </div>

          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">Welcome back 👋</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
              Sign in to your SheCare AI account.
            </p>
          </div>

          {/* Error */}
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

          <form onSubmit={handleLogin} className="space-y-5">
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
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsResetOpen(true)}
                  className="text-xs font-semibold text-hercare-purple hover:text-hercare-pink transition-colors focus:outline-none"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
            </div>

            {/* Submit */}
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
                  Signing in...
                </span>
              ) : (
                <>
                  Sign In to SheCare AI
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
            <span className="text-xs text-slate-400 font-semibold">or continue with</span>
            <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
          </div>

          {/* Google Login */}
          <button 
            type="button"
            onClick={handleGoogleLogin}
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
            {isGoogleLoading ? "Signing in..." : "Continue with Google"}
          </button>

          {/* Sign up link */}
          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-bold text-hercare-purple hover:text-hercare-pink transition-colors">
              Sign up free
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {isResetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-md glass-card p-8 rounded-3xl border border-slate-200/60 dark:border-slate-800/50 shadow-2xl relative"
            >
              <button
                type="button"
                onClick={closeResetModal}
                className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center mb-6">
                <div className="h-12 w-12 rounded-2xl gradient-bg-hercare flex items-center justify-center mx-auto shadow-lg mb-3">
                  <KeyRound className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white">Reset Password</h2>
                <p className="text-xs text-slate-400 mt-1">
                  {resetStep === 1 && "Verify your registered email address"}
                  {resetStep === 2 && "Enter your new account password"}
                  {resetStep === 3 && "Your password has been successfully updated"}
                </p>
              </div>

              {resetError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-medium">
                  {resetError}
                </div>
              )}

              {/* Step 1: Verify Email */}
              {resetStep === 1 && (
                <form onSubmit={handleVerifyEmail} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      required
                      autoComplete="off"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm focus:outline-none focus:border-hercare-purple transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-3.5 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60"
                  >
                    {resetLoading ? "Verifying..." : "Verify Account"}
                  </button>
                </form>
              )}

              {/* Step 2: Reset Password */}
              {resetStep === 2 && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">New Password</label>
                    <input
                      type="password"
                      required
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm focus:outline-none focus:border-hercare-purple transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-sm focus:outline-none focus:border-hercare-purple transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full py-3.5 rounded-2xl gradient-bg-hercare text-white font-bold text-sm shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60"
                  >
                    {resetLoading ? "Updating..." : "Reset Password"}
                  </button>
                </form>
              )}

              {/* Step 3: Success Screen */}
              {resetStep === 3 && (
                <div className="text-center space-y-4">
                  <div className="h-16 w-16 bg-green-500/10 dark:bg-green-500/20 border border-green-500/30 text-green-500 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Password Updated!</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    You can now sign in using your new credentials. We have pre-filled your email address.
                  </p>
                  <button
                    type="button"
                    onClick={closeResetModal}
                    className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-white font-bold text-xs transition-all"
                  >
                    Back to Login
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
