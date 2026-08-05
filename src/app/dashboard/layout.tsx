"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  Heart,
  Brain,
  ShieldAlert,
  Search,
  Bell,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Trash2,
  BookOpen,
  Building2,
  Users,
  FileText,
  Calendar,
  User,
  Stethoscope,
  Globe,
  Phone,
} from "lucide-react";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import CommandPalette from "@/components/CommandPalette";
import PageTransition from "@/components/PageTransition";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import GsapMagnet from "@/components/GsapMagnet";
import GlowBackground from "@/components/GlowBackground";

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  category: string;
  badge?: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isLoading, logout, deleteUserAccount } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Your cycle prediction is ready — next period in 5 days", time: "Just now", read: false },
    { id: 2, text: "Dr. Priya Menon confirmed your appointment for tomorrow", time: "1h ago", read: false },
    { id: 3, text: "AI found 3 new government schemes matching your profile", time: "3h ago", read: false },
    { id: 4, text: "Medicine reminder: Take Iron supplements at 8:00 PM", time: "5h ago", read: true },
  ]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const menuItems: SidebarItem[] = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard, color: "text-hercare-purple", category: "Core" },
    { name: "AI Assistant", href: "/dashboard/ai-assistant", icon: Sparkles, color: "text-hercare-pink", category: "Core", badge: "AI" },
    { name: "Find Experts", href: "/dashboard/experts", icon: Stethoscope, color: "text-hercare-teal", category: "Care" },
    { name: "Appointments", href: "/dashboard/appointments", icon: Calendar, color: "text-hercare-purple", category: "Care" },
    { name: "Knowledge Hub", href: "/dashboard/knowledge-hub", icon: BookOpen, color: "text-hercare-pink", category: "Resources" },
    { name: "Govt Schemes", href: "/dashboard/gov-schemes", icon: Globe, color: "text-amber-500", category: "Resources" },
    { name: "NGO Directory", href: "/dashboard/ngo-directory", icon: Building2, color: "text-hercare-teal", category: "Resources" },
    { name: "Community", href: "/dashboard/community", icon: Users, color: "text-rose-500", category: "Community" },
    { name: "Health Passport", href: "/dashboard/health-passport", icon: FileText, color: "text-hercare-purple", category: "My Health" },
    { name: "Emergency SOS", href: "/dashboard/emergency", icon: ShieldAlert, color: "text-red-500", category: "Safety", badge: "LIVE" },
    { name: "Profile", href: "/dashboard/profile", icon: User, color: "text-slate-500", category: "Account" },
  ];

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "WARNING: This action is permanent. All your health data will be permanently deleted.\n\nAre you sure you want to delete your account?"
    );
    if (confirmDelete) {
      const res = await deleteUserAccount();
      if (!res?.success) alert(`Failed to delete account: ${res?.error}`);
    }
  };

  const markAllRead = () => setNotifications(notifications.map(n => ({ ...n, read: true })));
  const unreadCount = notifications.filter(n => !n.read).length;
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    if (isNotificationsOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isNotificationsOpen]);

  const currentPage = menuItems.find(item => pathname === item.href) || menuItems[0];
  const categories = ["Core", "Care", "Resources", "Community", "My Health", "Safety", "Account"];

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0a0a0f]">
        <div className="relative h-20 w-20 mb-6">
          <div className="absolute inset-0 rounded-full gradient-bg-hercare animate-ping opacity-30" />
          <div className="absolute inset-2 rounded-full gradient-bg-hercare flex items-center justify-center">
            <span className="text-white font-black text-2xl">H</span>
          </div>
        </div>
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 animate-pulse">
          Loading HerCare AI...
        </span>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#0a0a0f] font-sans transition-colors duration-300 flex overflow-hidden">
      <GlowBackground />

      {/* Background effects */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-hercare-purple/5 pointer-events-none blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-hercare-pink/5 pointer-events-none blur-[100px]" />

      {/* ─── SIDEBAR DESKTOP ─── */}
      <motion.aside
        animate={{ width: isCollapsed ? "72px" : "256px" }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:flex flex-col h-screen sticky top-0 left-0 border-r border-slate-200/50 dark:border-hercare-purple/10 backdrop-blur-xl z-30 shrink-0 select-none"
        style={{ background: "var(--sidebar-bg)" }}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/30 dark:border-hercare-purple/10">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden min-w-0">
            <div className="h-9 w-9 rounded-xl gradient-bg-hercare flex items-center justify-center shadow-lg shadow-hercare-purple/20 shrink-0">
              <span className="text-white font-black text-base">S</span>
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-left min-w-0"
              >
                <span className="font-black text-sm gradient-text-hercare block truncate">SheCare AI</span>
                <p className="text-[8px] tracking-wider uppercase font-bold text-hercare-teal leading-none">Women&apos;s Health</p>
              </motion.div>
            )}
          </Link>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg hover:bg-hercare-purple/10 text-slate-400 hover:text-hercare-purple transition-colors shrink-0"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto no-scrollbar">
          {categories.map((category) => {
            const items = menuItems.filter(i => i.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category} className="mb-4">
                {!isCollapsed && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-2 mb-1 text-[9px] font-black uppercase tracking-[0.15em] text-slate-400 dark:text-slate-600"
                  >
                    {category}
                  </motion.p>
                )}
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                    return (
                      <div key={item.name} className="relative group/item">
                        <GsapMagnet className="w-full">
                          <Link
                            href={item.href}
                            className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-semibold transition-all relative ${
                              isActive
                                ? "bg-gradient-to-r from-hercare-purple/15 to-hercare-pink/10 text-hercare-purple dark:text-hercare-purple-light shadow-sm"
                                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-hercare-purple/5"
                            }`}
                          >
                            {isActive && !isCollapsed && (
                              <motion.div
                                layoutId="activeIndicator"
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-gradient-to-b from-hercare-purple to-hercare-pink"
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                              />
                            )}
                            <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? "text-hercare-purple" : item.color}`} />
                            {!isCollapsed && (
                              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="truncate flex-1">
                                {item.name}
                              </motion.span>
                            )}
                            {item.badge && !isCollapsed && (
                              <span className={`ml-auto text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                                item.badge === "LIVE"
                                  ? "bg-red-500/15 text-red-500 animate-pulse"
                                  : "bg-hercare-purple/15 text-hercare-purple"
                              }`}>
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </GsapMagnet>
                        {/* Tooltip when collapsed */}
                        {isCollapsed && (
                          <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-semibold rounded-lg shadow-xl whitespace-nowrap opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all duration-200 z-50 pointer-events-none">
                            <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-800 rotate-45" />
                            {item.name}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-200/30 dark:border-hercare-purple/10">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-hercare-purple/5 border border-hercare-purple/10">
            <div className="relative h-9 w-9 rounded-xl gradient-bg-hercare flex items-center justify-center text-white font-black text-sm shadow shrink-0">
              {(user?.profile?.name || user?.name || "U")[0].toUpperCase()}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-slate-900 bg-hercare-teal" />
            </div>
            {!isCollapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-left overflow-hidden flex-1">
                <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                  {user?.profile?.name || user?.name || "User"}
                </p>
                <p className="text-[9px] font-bold text-hercare-teal">HerCare Member</p>
              </motion.div>
            )}
            {!isCollapsed && (
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={handleDeleteAccount} title="Delete account" className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-all">
                  <Trash2 className="h-4 w-4" />
                </button>
                <button onClick={logout} title="Logout" className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-all">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* ─── MAIN CONTENT ─── */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">

        {/* HEADER */}
        <header className="h-16 flex items-center justify-between px-4 md:px-6 bg-white/60 dark:bg-slate-900/40 border-b border-slate-200/50 dark:border-hercare-purple/10 backdrop-blur-md z-20 select-none">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:text-hercare-purple transition-all"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Mobile current page */}
            <div className="md:hidden flex items-center gap-2">
              {React.createElement(currentPage.icon, { className: `h-5 w-5 ${currentPage.color}` })}
              <span className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[140px]">{currentPage.name}</span>
            </div>

            {/* AI Search Bar */}
            <button
              onClick={() => setIsCommandOpen(true)}
              className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 text-slate-400 hover:text-hercare-purple hover:border-hercare-purple/30 transition-all text-xs w-[220px] lg:w-[300px] text-left shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-hercare-purple shrink-0" />
              <span className="flex-1 truncate">Ask AI or search...</span>
              <kbd className="hidden lg:inline-flex text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200/60 dark:border-slate-700">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <ThemeSwitcher />

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 hover:bg-hercare-purple/5 text-slate-600 dark:text-slate-300 transition-all relative shadow-sm"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-hercare-pink ring-2 ring-white dark:ring-slate-950 animate-pulse" />
                )}
              </button>
              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 dark:border-hercare-purple/20 bg-white dark:bg-slate-900 p-4 shadow-xl z-50 text-left"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
                      <span className="text-sm font-bold text-slate-800 dark:text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-[10px] font-bold text-hercare-purple hover:text-hercare-pink uppercase tracking-wider">
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
                      {notifications.map((notif) => (
                        <div key={notif.id} className={`p-3 rounded-xl border transition-all ${
                          notif.read
                            ? "bg-slate-50/50 dark:bg-slate-950/20 border-transparent opacity-60"
                            : "bg-hercare-purple/5 border-hercare-purple/15"
                        }`}>
                          <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">{notif.text}</p>
                          <span className="text-[9px] font-bold text-slate-400 uppercase mt-1.5 block tracking-wider">{notif.time}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Avatar */}
            <div className="h-9 w-9 rounded-xl gradient-bg-hercare text-white flex items-center justify-center font-bold text-sm shadow shrink-0">
              {(user?.profile?.name || user?.name || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar pb-24 md:pb-6">
          <PageTransition>
            {children}
          </PageTransition>
        </main>
      </div>

      {/* MOBILE SIDEBAR DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-black/50 z-40"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="md:hidden fixed left-0 top-0 h-full w-64 bg-white dark:bg-slate-900 border-r border-hercare-purple/15 z-50 flex flex-col shadow-2xl"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/30 dark:border-hercare-purple/10">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl gradient-bg-hercare flex items-center justify-center">
                    <span className="text-white font-black text-sm">H</span>
                  </div>
                  <span className="font-black text-sm gradient-text-hercare">HerCare AI</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-hercare-purple hover:bg-hercare-purple/5">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto py-4 px-3 no-scrollbar">
                {categories.map((category) => {
                  const items = menuItems.filter(i => i.category === category);
                  if (items.length === 0) return null;
                  return (
                    <div key={category} className="mb-4">
                      <p className="px-2 mb-1 text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">{category}</p>
                      <div className="space-y-0.5">
                        {items.map((item) => {
                          const Icon = item.icon;
                          const isActive = pathname === item.href;
                          return (
                            <Link
                              key={item.name}
                              href={item.href}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                                isActive
                                  ? "bg-hercare-purple/10 text-hercare-purple"
                                  : "text-slate-500 hover:text-hercare-purple hover:bg-hercare-purple/5"
                              }`}
                            >
                              <Icon className={`h-4 w-4 ${item.color}`} />
                              {item.name}
                              {item.badge && (
                                <span className={`ml-auto text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase ${
                                  item.badge === "LIVE" ? "bg-red-500/15 text-red-500 animate-pulse" : "bg-hercare-purple/15 text-hercare-purple"
                                }`}>{item.badge}</span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-slate-200/30 dark:border-hercare-purple/10">
                <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 text-sm font-semibold transition-all">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/90 dark:bg-slate-900/90 border-t border-hercare-purple/15 glass-panel backdrop-blur-xl z-30 flex items-center justify-around px-2 select-none">
        {[menuItems[0], menuItems[1], menuItems[2], menuItems[9]].map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
                isActive ? "text-hercare-purple scale-[1.05]" : "text-slate-500"
              }`}
            >
              <Icon className={`h-5 w-5 ${item.href === "/dashboard/emergency" ? "animate-pulse text-red-500" : ""}`} />
              <span className="text-[9px] font-bold mt-1 tracking-tight">{item.name.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </div>
  );
}
