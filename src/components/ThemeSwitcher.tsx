"use client";

import React, { useRef } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { motion } from "framer-motion";
import gsap from "gsap";
import GsapMagnet from "./GsapMagnet";

export default function ThemeSwitcher({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleToggle = (e: React.MouseEvent) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    const overlay = overlayRef.current;
    
    if (!rect || !overlay) {
      toggleTheme();
      return;
    }

    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    // Set starting position of the circle overlay
    gsap.set(overlay, {
      clipPath: `circle(0px at ${x}px ${y}px)`,
      backgroundColor: theme === "light" ? "#070512" : "#fafafa",
      opacity: 1,
      zIndex: 99999,
    });

    // Animate circular reveal
    gsap.to(overlay, {
      clipPath: `circle(${Math.max(window.innerWidth, window.innerHeight) * 1.5}px at ${x}px ${y}px)`,
      duration: 0.65,
      ease: "power3.inOut",
      onComplete: () => {
        // Switch the actual theme class
        toggleTheme();
        
        // Fade out overlay
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.4,
          ease: "power2.out",
          onComplete: () => {
            gsap.set(overlay, { zIndex: -1 });
          }
        });
      }
    });
  };

  return (
    <>
      <div 
        ref={overlayRef} 
        className="fixed inset-0 pointer-events-none z-[-1] opacity-0"
      />
      <GsapMagnet>
        <button
          ref={buttonRef}
          onClick={handleToggle}
          suppressHydrationWarning
          className={`relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all focus:outline-none shadow-sm ${className}`}
          aria-label="Toggle Theme"
        >
          <motion.div
            initial={false}
            animate={{ rotate: theme === "dark" ? 180 : 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-amber-400" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-600" />
            )}
          </motion.div>
        </button>
      </GsapMagnet>
    </>
  );
}
