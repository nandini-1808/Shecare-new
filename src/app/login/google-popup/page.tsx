"use client";

import React, { useState } from "react";

export default function GooglePopupPage() {
  const [customEmail, setCustomEmail] = useState("");
  const [customName, setCustomName] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  const selectAccount = (email: string, name: string) => {
    if (window.opener) {
      window.opener.postMessage({ email, name }, window.location.origin);
      window.close();
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail) return;
    const displayName = customName || customEmail.split("@")[0];
    selectAccount(customEmail, displayName);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 antialiased text-slate-800">
      <div className="bg-white w-full max-w-[450px] rounded-lg border border-slate-200 shadow-md p-10 flex flex-col items-center">
        {/* Google Logo */}
        <div className="mb-6">
          <svg className="h-6 w-auto" viewBox="0 0 24 24" height="24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
        </div>

        <h1 className="text-2xl font-normal text-slate-900 mb-2">Sign in with Google</h1>
        <p className="text-sm text-slate-600 mb-8">to continue to HerCare AI</p>

        {!showCustomInput ? (
          <div className="w-full space-y-2">
            {/* Account List */}
            <button
              onClick={() => selectAccount("demo.user@gmail.com", "Demo User")}
              className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-hercare-purple text-white flex items-center justify-center font-bold text-sm">
                  D
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-800">Demo User</div>
                  <div className="text-xs text-slate-500">demo.user@gmail.com</div>
                </div>
              </div>
            </button>

            <button
              onClick={() => selectAccount("admin.test@gmail.com", "Admin Account")}
              className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold text-sm">
                  A
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-800">Admin Account</div>
                  <div className="text-xs text-slate-500">admin.test@gmail.com</div>
                </div>
              </div>
            </button>

            {/* Custom Account Option */}
            <button
              onClick={() => setShowCustomInput(true)}
              className="w-full flex items-center gap-3 p-3 border border-slate-200 border-dashed rounded-md hover:bg-slate-50 transition-colors text-left text-sm text-hercare-purple font-medium"
            >
              <span className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-lg">+</span>
              Use another account
            </button>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className="w-full space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-hercare-purple text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Full Name (Optional)
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Google User"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-hercare-purple text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-md hover:bg-slate-50 text-sm font-medium text-slate-600 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-hercare-purple hover:bg-opacity-95 text-white rounded-md text-sm font-medium transition-colors"
              >
                Sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
