"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, Search, Menu, X, Sparkles } from "lucide-react";
import ThemeSwitcher from "./ThemeSwitcher";
import CommandPalette from "./CommandPalette";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { label: "Features",   href: "#features"     },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Reviews",    href: "#testimonials" },
  { label: "FAQ",        href: "#faq" },
];

export default function FloatingNavbar() {
  const { user } = useAuth();
  const [isCommandOpen, setIsCommandOpen]       = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection]       = useState<string>("");
  const [scrolled, setScrolled]                 = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id); },
        { threshold: 0.35, rootMargin: "-60px 0px 0px 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!href.startsWith("#")) return;
      e.preventDefault();
      const id = href.replace("#", "");
      const el = document.getElementById(id);
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); setActiveSection(id); }
      setIsMobileMenuOpen(false);
    },
    []
  );

  return (
    <>
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-4xl rounded-2xl px-4 md:px-6 py-2.5 flex items-center justify-between transition-all duration-300 ${
          scrolled
            ? "glass-panel shadow-xl shadow-hercare-purple/10 border border-hercare-purple/20 backdrop-blur-xl"
            : "glass-panel shadow-lg border border-slate-200/40 dark:border-slate-800/30 backdrop-blur-md"
        }`}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl gradient-bg-hercare flex items-center justify-center shadow-lg shadow-hercare-purple/25 shrink-0">
            <span className="text-white font-black text-base">S</span>
          </div>
          <div>
            <span className="font-black text-base gradient-text-hercare group-hover:opacity-90 transition-opacity">
              SheCare AI
            </span>
            <p className="hidden sm:block text-[8px] tracking-widest uppercase font-bold text-hercare-teal leading-none">
              Trusted Women&apos;s Healthcare
            </p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const sectionId = link.href.replace("#", "");
            const isActive  = activeSection === sectionId;
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`relative px-3 py-1.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${
                  isActive
                    ? "text-hercare-purple dark:text-hercare-purple-light"
                    : "text-slate-600 dark:text-slate-300 hover:text-hercare-purple dark:hover:text-hercare-purple-light"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navActiveIndicator"
                    className="absolute inset-0 rounded-xl bg-hercare-purple/8 dark:bg-hercare-purple/10 border border-hercare-purple/20"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-3">

          <ThemeSwitcher />

          {user ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md shadow-hercare-purple/20 hover:shadow-hercare-purple/35 hover:scale-[1.02] transition-all"
            >
              <span>Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl gradient-bg-hercare text-white text-xs font-bold shadow-md shadow-hercare-purple/20 hover:scale-[1.02] transition-all"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Get Started</span>
            </Link>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeSwitcher />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-hercare-purple/5 hover:text-hercare-purple transition-all"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-39 w-[95%] rounded-2xl glass-panel shadow-xl border border-hercare-purple/20 p-5 md:hidden flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const sectionId = link.href.replace("#", "");
                const isActive  = activeSection === sectionId;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`text-sm font-semibold transition-colors px-3 py-2.5 rounded-xl ${
                      isActive
                        ? "text-hercare-purple bg-hercare-purple/8"
                        : "text-slate-700 dark:text-slate-200 hover:text-hercare-purple hover:bg-hercare-purple/5"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
            <hr className="border-slate-200 dark:border-slate-800" />
            <Link
              href={user ? "/dashboard" : "/login"}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl gradient-bg-hercare text-white font-bold text-sm shadow-md"
            >
              <Sparkles className="h-4 w-4" />
              <span>{user ? "Go to Dashboard" : "Get Started"}</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </>
  );
}
