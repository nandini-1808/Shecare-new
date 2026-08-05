"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Sparkles, Send, Mic, MicOff, FileText, Upload, X, User, Stethoscope, AlertTriangle, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { findIndianFemaleVoice } from "@/utils/speech";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  suggestions?: string[];
  confidence?: number;
  specialist?: string;
}

const QUICK_TOPICS = [
  { label: "Irregular Periods", emoji: "🩸", query: "I have been having irregular periods for the past 3 months. What could be causing this?" },
  { label: "PCOS Symptoms", emoji: "🔬", query: "What are the symptoms of PCOS and how is it diagnosed?" },
  { label: "Pregnancy Guidance", emoji: "🤰", query: "I just found out I'm pregnant. What should I do in the first trimester?" },
  { label: "Menopause Signs", emoji: "🌡️", query: "I'm 48 years old and experiencing hot flashes. Could this be menopause?" },
  { label: "Mental Health", emoji: "🧠", query: "I've been feeling anxious and overwhelmed lately. Can you help me with some coping strategies?" },
  { label: "Nutrition Advice", emoji: "🥗", query: "What foods are best for hormonal balance in women?" },
  { label: "Breast Health", emoji: "💗", query: "When should I do a breast self-exam and what should I look for?" },
  { label: "Report Analysis", emoji: "📋", query: "Can you help me understand what my lab report means?" },
];

// ─── Voice Waveform Animation ──────────────────────────────────────────────────
function VoiceWaveform({ isActive }: { isActive: boolean }) {
  return (
    <div className="flex items-center gap-[3px] h-5">
      {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-white"
          animate={isActive ? {
            height: [`${h * 3}px`, `${h * 8}px`, `${h * 3}px`],
          } : { height: "3px" }}
          transition={{
            duration: 0.5,
            delay: i * 0.06,
            repeat: isActive ? Infinity : 0,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I'm SheCare AI, your personal women's health assistant. 🌸\n\nI'm here to help you with:\n• Understanding symptoms and when to seek care\n• Guidance on periods, PCOS, pregnancy, and menopause\n• Mental health and nutrition support\n• Finding the right specialists\n• Explaining medical reports in simple language\n\n**Remember:** I provide health information and guidance, but I'm not a substitute for professional medical care. I'll always recommend you consult a verified doctor for medical decisions.\n\nHow can I help you today?`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("shecareVoiceEnabled");
      return saved === "false" ? false : true; // default true
    }
    return true;
  });
  const [selectedSpeaker, setSelectedSpeaker] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("shecareSelectedSpeaker");
      return saved || "kavya";
    }
    return "kavya";
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoSendTimeoutRef = useRef<any>(null);
  const latestTranscriptRef = useRef<string>("");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    // Cleanup timeout on unmount
    return () => {
      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
      }
    };
  }, [messages]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current = null;
      } catch (err) {
        console.error("Error stopping audio:", err);
      }
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  // ─── Text-to-Speech: Speak AI Response (Sarvam AI / Indian Female Voice) ─────────
  const speakText = useCallback(async (text: string) => {
    if (!voiceEnabled || typeof window === "undefined") return;
    stopSpeaking();

    // Strip markdown-like symbols for cleaner speech
    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/•/g, "")
      .replace(/\n/g, " ")
      .slice(0, 800); // Limit to avoid very long reads

    if (!cleanText.trim()) return;

    // Detect Hindi characters
    const isHindi = /[\u0900-\u097F]/.test(cleanText);
    const targetLang = isHindi ? "hi-IN" : "en-IN";

    // 1. Try Sarvam AI Text-to-Speech API with selected Indian Female Voice
    try {
      setIsSpeaking(true);
      const token = localStorage.getItem("unicare_token");
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          text: cleanText,
          lang: targetLang,
          speaker: isHindi ? "neha" : selectedSpeaker,
          pace: 0.9
        })
      });

      const data = await response.json();
      if (!response.ok || data.fallback || !data.audio) {
        throw new Error(data.error || "Sarvam AI API unavailable");
      }

      const audioBytes = Uint8Array.from(atob(data.audio), c => c.charCodeAt(0));
      const audioBlob = new Blob([audioBytes], { type: "audio/wav" });
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audioRef.current = audio;
      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
      return;
    } catch (err) {
      console.warn("Using browser Indian female voice fallback:", err);
    }

    // 2. Fallback to Browser Native Speech Synthesis with Indian Female Voice
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLang;
    utterance.rate = 1.0;
    utterance.pitch = 1.05;
    utterance.volume = 1;

    const indianFemaleVoice = findIndianFemaleVoice();
    if (indianFemaleVoice) {
      utterance.voice = indianFemaleVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled, selectedSpeaker, stopSpeaking]);

  // ─── Speech Recognition: Voice Input ────────────────────────────────────────
  const stopRecording = () => {
    if (autoSendTimeoutRef.current) {
      clearTimeout(autoSendTimeoutRef.current);
      autoSendTimeoutRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    setIsRecording(false);

    // If user manually stops recording and we have captured transcript, send it immediately
    const textToSend = latestTranscriptRef.current.trim();
    if (textToSend) {
      sendMessage(textToSend);
      latestTranscriptRef.current = "";
      setInput("");
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    setVoiceError("");
    latestTranscriptRef.current = "";
    if (autoSendTimeoutRef.current) {
      clearTimeout(autoSendTimeoutRef.current);
      autoSendTimeoutRef.current = null;
    }

    // Check for SpeechRecognition support
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError("Voice input is not supported in your browser. Please use Chrome or Edge.");
      return;
    }

    // Create a new SpeechRecognition instance
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    // Set up event handlers
    recognition.onstart = () => {
      setIsRecording(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
      latestTranscriptRef.current = transcript;

      // Reset auto-send timer whenever new speech/transcript is received (2-second silence trigger)
      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
      }
      autoSendTimeoutRef.current = setTimeout(() => {
        const textToSend = latestTranscriptRef.current.trim();
        if (textToSend) {
          try {
            recognition.stop();
          } catch {
            // Ignore
          }
          setIsRecording(false);
          sendMessage(textToSend);
          latestTranscriptRef.current = "";
          setInput("");
        }
      }, 2000);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setVoiceError("Microphone permission denied. Please allow microphone access in your browser settings.");
      } else if (event.error !== "aborted") {
        setVoiceError("Voice recording failed. Please try again.");
      }
      setIsRecording(false);

      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
        autoSendTimeoutRef.current = null;
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
      // If recognition ended naturally and we have a transcript that hasn't been sent yet:
      const textToSend = latestTranscriptRef.current.trim();
      if (textToSend) {
        if (autoSendTimeoutRef.current) {
          clearTimeout(autoSendTimeoutRef.current);
          autoSendTimeoutRef.current = null;
        }
        sendMessage(textToSend);
        latestTranscriptRef.current = "";
        setInput("");
      }
    };

    // Store the recognition instance and start it
    recognitionRef.current = recognition;
    recognition.start();
  };


  const getClientFallbackResponse = (query: string, name?: string) => {
    const q = query.toLowerCase();
    const userName = name || "User";

    if (q.includes("period") || q.includes("irregular") || q.includes("cycle") || q.includes("bleeding") || q.includes("cramp")) {
      return {
        response: `**Clinical Guidance: Menstrual Cycle & Period Health**\n\nHello ${userName}, irregular menstrual cycles or severe cramping can be caused by hormonal fluctuations, thyroid variations, PCOS, stress, or nutritional factors.\n\n**Recommended Action Steps:**\n• Track your period start dates, flow volume, and symptoms daily.\n• Request a diagnostic blood panel (TSH, Prolactin, LH/FSH) from a verified doctor.\n• Schedule a pelvic ultrasound if irregularities persist for more than 2-3 cycles.\n\n*Disclaimer: Always consult a verified gynecologist for medical diagnosis.*`,
        confidence: 92,
        specialist: "Gynecologist"
      };
    } else if (q.includes("pcos") || q.includes("pcod") || q.includes("cyst") || q.includes("acne") || q.includes("hair")) {
      return {
        response: `**Clinical Guidance: PCOS / PCOD Management**\n\nPolycystic Ovary Syndrome (PCOS) is a common hormonal condition characterized by irregular cycles, insulin resistance, and elevated androgens.\n\n**Recommended Action Steps:**\n• Adopt a low-glycemic index (GI) diet rich in fiber and lean protein.\n• Engage in 150 minutes of moderate exercise per week to optimize insulin sensitivity.\n• Consult a specialist to evaluate fasting glucose, HbA1c, and pelvic ultrasound parameters.`,
        confidence: 95,
        specialist: "Gynecologist / Endocrinologist"
      };
    } else if (q.includes("pregnant") || q.includes("pregnancy") || q.includes("trimester") || q.includes("folic acid")) {
      return {
        response: `**Clinical Guidance: Early Pregnancy & Maternal Health**\n\nNavigating pregnancy requires dedicated maternal health care and proper prenatal nutrition.\n\n**Recommended Action Steps:**\n• Ensure daily intake of 400-800 mcg of Folic Acid.\n• Stay hydrated and eat small, frequent meals to manage morning sickness.\n• Confirm pregnancy via quantitative serum beta-hCG and schedule a first-trimester prenatal scan (6-8 weeks).`,
        confidence: 94,
        specialist: "Obstetrician & Gynecologist (OB-GYN)"
      };
    } else if (q.includes("anxious") || q.includes("anxiety") || q.includes("stress") || q.includes("mood") || q.includes("pms")) {
      return {
        response: `**Clinical Guidance: Emotional Wellness & Mood Support**\n\nHormonal shifts during your cycle can impact neurotransmitters like serotonin, leading to PMS/PMDD symptoms or heightened anxiety.\n\n**Recommended Action Steps:**\n• Log your daily mood patterns alongside cycle days.\n• Consider Magnesium glycinate and Vitamin B6 to support luteal phase mood stability.\n• Practice deep breathing and mindfulness routines.`,
        confidence: 90,
        specialist: "Clinical Psychologist / Psychiatrist"
      };
    } else if (q.includes("food") || q.includes("diet") || q.includes("iron") || q.includes("anemia") || q.includes("vitamin")) {
      return {
        response: `**Clinical Guidance: Women's Nutrition & Anemia Management**\n\nIron deficiency anemia is widespread among women due to monthly menstrual blood loss.\n\n**Recommended Action Steps:**\n• Increase intake of spinach, lentils, seeds, and citrus fruits.\n• Avoid tea/coffee within 1 hour of meals to prevent iron absorption inhibition.\n• Check your Complete Blood Count (CBC) and Serum Ferritin levels with a doctor.`,
        confidence: 93,
        specialist: "Clinical Nutritionist / Dietitian"
      };
    } else {
      return {
        response: `**Clinical Guidance: SheCare Personal Wellness Overview**\n\nHello ${userName}, I have received your health inquiry. Here is a general clinical recommendation:\n\n**Recommended Action Steps:**\n• Track daily biometrics, symptoms, and hydration (target 2.5L/day).\n• Ensure 7-8 hours of quality sleep daily.\n• Schedule annual routine checkups with your doctor for comprehensive screening.`,
        confidence: 90,
        specialist: "Gynecologist / General Physician"
      };
    }
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    stopSpeaking(); // Stop any ongoing speech when user sends new message

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("unicare_token") : null;
      const profile = user?.profile;

      const history = messages.slice(1).map(m => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }]
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: text,
          history,
          userProfile: profile ? { ...profile, name: user?.name } : { name: user?.name }
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const responseText = data.response || "I have analyzed your query.";
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: responseText,
          timestamp: new Date(),
          confidence: data.confidence || 90,
          specialist: data.specialist || "Gynecologist",
        };
        setMessages(prev => [...prev, aiMessage]);
        speakText(responseText);
      } else {
        const fallback = getClientFallbackResponse(text, user?.name);
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: fallback.response,
          timestamp: new Date(),
          confidence: fallback.confidence,
          specialist: fallback.specialist,
        };
        setMessages(prev => [...prev, aiMessage]);
        speakText(fallback.response);
      }
    } catch {
      const fallback = getClientFallbackResponse(text, user?.name);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: fallback.response,
        timestamp: new Date(),
        confidence: fallback.confidence,
        specialist: fallback.specialist,
      };
      setMessages(prev => [...prev, aiMessage]);
      speakText(fallback.response);
    }
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatTime = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-bold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const renderContent = (content: string) => {
    return content.split("\n").map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-1.5" />;

      if (trimmed.startsWith("• ") || trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const listText = trimmed.replace(/^[•\-\*]\s*/, "");
        return (
          <div key={i} className="flex items-start gap-2 my-1 pl-1">
            <span className="text-hercare-purple font-bold shrink-0 mt-0.5">•</span>
            <span className="flex-1 text-slate-700 dark:text-slate-200">{renderFormattedText(listText)}</span>
          </div>
        );
      }

      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        return (
          <div key={i} className="flex items-start gap-2 my-1 pl-1">
            <span className="text-hercare-teal font-bold shrink-0 mt-0.5">{numMatch[1]}.</span>
            <span className="flex-1 text-slate-700 dark:text-slate-200">{renderFormattedText(numMatch[2])}</span>
          </div>
        );
      }

      return (
        <p key={i} className="my-1 leading-relaxed text-slate-700 dark:text-slate-200">
          {renderFormattedText(line)}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px-48px)] md:h-[calc(100vh-64px)] max-w-4xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800/50 mb-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl gradient-bg-hercare flex items-center justify-center shadow-lg shadow-hercare-purple/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-black text-slate-800 dark:text-white text-base">SheCare AI Assistant</h1>
            <div className="flex items-center gap-1.5">
              <div className={`h-2 w-2 rounded-full ${isSpeaking ? "bg-hercare-pink animate-pulse" : "bg-hercare-teal animate-pulse"}`} />
              <span className="text-xs text-hercare-teal font-semibold">
                {isSpeaking ? "🔊 Speaking..." : "Online · Women's Health Specialist"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Voice Speaker Selector Dropdown */}
          {voiceEnabled && (
            <select
              value={selectedSpeaker}
              onChange={(e) => {
                setSelectedSpeaker(e.target.value);
                if (isSpeaking) stopSpeaking();
              }}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none cursor-pointer hover:border-hercare-purple transition-all"
              title="Choose Indian Female Voice"
            >
              <option value="kavya">🌸 Kavya (Soft & Simple)</option>
              <option value="shreya">🌺 Shreya (Friendly & Conversational)</option>
              <option value="simran">🌼 Simran (Casual Indian Voice)</option>
              <option value="pooja">🌷 Pooja (Warm & Sisterly)</option>
              <option value="shruti">🌺 Shruti (Melodious & Gentle)</option>
              <option value="kavitha">🌻 Kavitha (Gentle Indian Voice)</option>
              <option value="anushka">🌷 Anushka (Classic Voice)</option>
              <option value="neha">🌹 Neha (Hindi Voice)</option>
            </select>
          )}

          {/* Voice Output Toggle */}
          <button
            onClick={() => { setVoiceEnabled(!voiceEnabled); if (isSpeaking) stopSpeaking(); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              voiceEnabled
                ? "gradient-bg-hercare text-white border-transparent shadow-md"
                : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-hercare-purple"
            }`}
            title={voiceEnabled ? "Mute AI voice" : "Enable AI voice"}
          >
            {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:block">{voiceEnabled ? "Voice On" : "Voice Off"}</span>
          </button>
          <span className="text-[10px] font-black px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 border border-amber-400/20 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            Not a Diagnosis Tool
          </span>
        </div>
      </div>

      {/* Quick Topics */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-3">
        {QUICK_TOPICS.map((topic) => (
          <button
            key={topic.label}
            onClick={() => sendMessage(topic.query)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-hercare-purple/20 bg-hercare-purple/5 hover:bg-hercare-purple/10 text-hercare-purple text-xs font-semibold whitespace-nowrap transition-all hover:scale-105 shrink-0"
          >
            <span>{topic.emoji}</span>
            {topic.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pb-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              {/* Avatar */}
              <div className={`h-8 w-8 rounded-xl flex items-center justify-center text-sm shrink-0 ${
                msg.role === "assistant"
                  ? "gradient-bg-hercare text-white shadow-md shadow-hercare-purple/20"
                  : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
              }`}>
                {msg.role === "assistant" ? <Sparkles className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>

              {/* Bubble */}
              <div className={`max-w-[80%] space-y-2 ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col`}>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "gradient-bg-hercare text-white shadow-lg shadow-hercare-purple/20"
                    : "glass-card border border-slate-200/60 dark:border-slate-800/50 text-slate-700 dark:text-slate-300"
                }`}>
                  <div className="space-y-1">{renderContent(msg.content)}</div>
                </div>

                {/* AI Metadata + Speak button for AI messages */}
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-2">
                    {msg.confidence && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-hercare-teal/10 text-hercare-teal">
                        {msg.confidence}% Confidence
                      </span>
                    )}
                    {msg.specialist && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-hercare-purple/10 text-hercare-purple flex items-center gap-1">
                        <Stethoscope className="h-3 w-3" /> See {msg.specialist}
                      </span>
                    )}
                    {msg.id !== "welcome" && (
                      <button
                        onClick={() => speakText(msg.content)}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-hercare-purple hover:bg-hercare-purple/10 transition-all flex items-center gap-1"
                        title="Read this message aloud"
                      >
                        <Volume2 className="h-3 w-3" /> Read
                      </button>
                    )}
                  </div>
                )}

                <span className="text-[9px] text-slate-400 px-1">{formatTime(msg.timestamp)}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="h-8 w-8 rounded-xl gradient-bg-hercare flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4 text-white animate-pulse" />
            </div>
            <div className="glass-card p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/50">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="h-2 w-2 rounded-full bg-hercare-purple animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
                <span className="text-xs text-slate-400">SheCare AI is thinking...</span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice Error Banner */}
      <AnimatePresence>
        {voiceError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl mb-2"
          >
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
            <span className="text-xs font-medium text-red-600 dark:text-red-400 flex-1">{voiceError}</span>
            <button onClick={() => setVoiceError("")}><X className="h-4 w-4 text-red-400" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploaded File Badge */}
      {uploadedFile && (
        <div className="flex items-center gap-2 px-4 py-2 bg-hercare-teal/10 border border-hercare-teal/20 rounded-xl mb-2">
          <FileText className="h-4 w-4 text-hercare-teal" />
          <span className="text-xs font-semibold text-hercare-teal flex-1 truncate">{uploadedFile}</span>
          <button onClick={() => setUploadedFile(null)}>
            <X className="h-4 w-4 text-hercare-teal" />
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-slate-200/60 dark:border-slate-800/50 pt-4">
        <div className={`flex items-end gap-3 p-3 rounded-2xl border ${
          isRecording
            ? "border-red-400/60 bg-red-50/50 dark:bg-red-900/10 ring-2 ring-red-400/20"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus-within:border-hercare-purple focus-within:ring-2 focus-within:ring-hercare-purple/20"
        } shadow-sm transition-all`}>
          {/* File upload */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl text-slate-400 hover:text-hercare-purple hover:bg-hercare-purple/5 transition-all shrink-0"
            title="Upload medical report"
          >
            <Upload className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.png"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && setUploadedFile(e.target.files[0].name)}
          />

          {/* Text area / Voice transcript area */}
          <div className="flex-1 relative">
            {isRecording ? (
              <div className="flex flex-col items-center justify-center py-2 gap-2">
                <VoiceWaveform isActive={isRecording} />
                <p className="text-xs text-red-500 font-semibold animate-pulse">Listening... speak now test</p>
                {input && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 text-center italic">"{input}"</p>
                )}
              </div>
            ) : (
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your symptoms, ask about periods, PCOS, pregnancy, or use 🎙️ to speak..."
                className="w-full resize-none bg-transparent text-sm text-slate-700 dark:text-white placeholder:text-slate-400 outline-none max-h-32 min-h-[40px]"
                rows={1}
              />
            )}
          </div>

          {/* Voice Input Button */}
          <button
            onClick={toggleRecording}
            className={`p-2.5 rounded-xl transition-all shrink-0 ${
              isRecording
                ? "bg-red-500 text-white shadow-lg shadow-red-500/30 scale-110"
                : "text-slate-400 hover:text-hercare-purple hover:bg-hercare-purple/5"
            }`}
            title={isRecording ? "Stop recording" : "Start voice input"}
          >
            {isRecording ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          {/* Send button */}
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-xl gradient-bg-hercare text-white shadow-md shadow-hercare-purple/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

        {/* Voice status hint */}
        <div className="flex items-center justify-between mt-2 px-1">
          <p className="text-[10px] text-slate-400 font-medium">
            SheCare AI provides health guidance only — always consult a verified doctor for medical decisions
          </p>
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold shrink-0">
            {isSpeaking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-1 text-hercare-pink"
              >
                <span className="animate-pulse">🔊</span>
                <button onClick={stopSpeaking} className="hover:text-hercare-purple transition-colors">Stop</button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}