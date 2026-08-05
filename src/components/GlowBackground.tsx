"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useTheme } from "@/context/ThemeContext";

// --- Animated Dotted Wave Background ---
function DotWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const DOT_GAP = 28;       // spacing between dots
    const DOT_RADIUS = 1.3;   // base dot radius
    const WAVE_AMPLITUDE = 6; // px vertical wave height
    const WAVE_SPEED = 0.012; // wave animation speed
    const WAVE_FREQ = 0.18;   // horizontal wave frequency

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let t = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      cols = Math.ceil(width / DOT_GAP) + 1;
      rows = Math.ceil(height / DOT_GAP) + 1;
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const baseX = col * DOT_GAP;
          const baseY = row * DOT_GAP;

          // Sine-wave Y offset staggered by column for ripple effect
          const waveOffset = Math.sin(col * WAVE_FREQ + t) * WAVE_AMPLITUDE;
          // Secondary wave along rows for 2D ripple
          const waveOffset2 = Math.sin(row * WAVE_FREQ * 0.7 + t * 0.8) * (WAVE_AMPLITUDE * 0.5);

          const dotX = baseX;
          const dotY = baseY + waveOffset + waveOffset2;

          // Pulse the opacity gently with the wave
          const wave = (Math.sin(col * WAVE_FREQ + row * WAVE_FREQ * 0.5 + t) + 1) / 2;
          const opacity = 0.10 + wave * 0.18;

          // Color: subtle purple-to-pink gradient based on position
          const r = Math.round(124 + (236 - 124) * (col / cols));
          const g = Math.round(58  + (72  - 58)  * (row / rows));
          const b = Math.round(237 + (153 - 237) * (col / cols));

          ctx.beginPath();
          ctx.arc(dotX, dotY, DOT_RADIUS + wave * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
          ctx.fill();
        }
      }

      t += WAVE_SPEED;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.9 }}
    />
  );
}

// --- Main GlowBackground ---
export default function GlowBackground() {
  const { theme } = useTheme();
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const blob3Ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (theme !== "dark") return;

    const tl1 = gsap.to(blob1Ref.current, {
      x: "random(-100, 100)",
      y: "random(-100, 100)",
      duration: 10,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    const tl2 = gsap.to(blob2Ref.current, {
      x: "random(-150, 150)",
      y: "random(-150, 150)",
      duration: 12,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    const tl3 = gsap.to(blob3Ref.current, {
      x: "random(-120, 120)",
      y: "random(-120, 120)",
      duration: 14,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    const onMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const xPercent = (clientX / window.innerWidth - 0.5) * 50;
      const yPercent = (clientY / window.innerHeight - 0.5) * 50;

      gsap.to(containerRef.current, {
        x: xPercent,
        y: yPercent,
        duration: 2,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", onMouseMove);

    return () => {
      tl1.kill();
      tl2.kill();
      tl3.kill();
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [theme]);

  if (theme !== "dark") return null;

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden bg-[#070512] transition-colors duration-500 pointer-events-none">

      {/* -- Layer 1: Animated Dot Wave Grid -- */}
      <DotWaveCanvas />

      {/* -- Layer 2: Animated Color Blobs (existing, on top of dots) -- */}
      <div ref={containerRef} className="absolute inset-0 opacity-35 blur-[130px]">
        <div
          ref={blob1Ref}
          className="absolute top-[10%] left-[20%] w-[35vw] h-[35vw] rounded-full bg-gradient-to-br from-violet-600 to-indigo-800 opacity-60"
        />
        <div
          ref={blob2Ref}
          className="absolute bottom-[15%] right-[15%] w-[40vw] h-[40vw] rounded-full bg-gradient-to-br from-pink-600 to-rose-800 opacity-50"
        />
        <div
          ref={blob3Ref}
          className="absolute top-[40%] right-[30%] w-[30vw] h-[30vw] rounded-full bg-gradient-to-br from-teal-500 to-emerald-700 opacity-40"
        />
      </div>

      {/* -- Layer 3: Vignette edge fade -- */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(7,5,18,0.85) 100%)",
        }}
      />
    </div>
  );
}
