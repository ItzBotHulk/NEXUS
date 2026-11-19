"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";

export function EyeTracker() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const leftEyeRef = useRef<HTMLDivElement>(null);
  const rightEyeRef = useRef<HTMLDivElement>(null);

  const [leftPupil, setLeftPupil] = useState({ x: 0, y: 0, angle: 0 });
  const [rightPupil, setRightPupil] = useState({ x: 0, y: 0, angle: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });

      const calculatePupilOffset = (eyeEl: HTMLDivElement | null) => {
        if (!eyeEl) return { x: 0, y: 0, angle: 0 };
        const rect = eyeEl.getBoundingClientRect();
        const eyeCenterX = rect.left + rect.width / 2;
        const eyeCenterY = rect.top + rect.height / 2;

        const deltaX = e.clientX - eyeCenterX;
        const deltaY = e.clientY - eyeCenterY;
        const angle = Math.atan2(deltaY, deltaX);
        const distance = Math.min(Math.hypot(deltaX, deltaY), 32); // Max pupil translation distance in px

        return {
          x: Math.cos(angle) * (distance * 0.45),
          y: Math.sin(angle) * (distance * 0.45),
          angle: (angle * 180) / Math.PI,
        };
      };

      setLeftPupil(calculatePupilOffset(leftEyeRef.current));
      setRightPupil(calculatePupilOffset(rightEyeRef.current));
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Occasional natural blink micro-interaction
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-xl mx-auto py-6 flex flex-col items-center justify-center select-none"
    >
      {/* Decorative Monospace Label */}
      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-volt animate-ping" />
        <span className="font-mono text-[11px] uppercase tracking-widest text-editorial-muted">
          KINETIC TELEMETRY // TRACKING CURSOR_VECTOR
        </span>
      </div>

      {/* Eyes Container */}
      <div className="flex items-center justify-center gap-5 sm:gap-8">
        {/* Left Eye */}
        <div
          ref={leftEyeRef}
          className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#E5E7EB] border-4 border-[#08090C] shadow-[0_12px_32px_rgba(0,0,0,0.6)] flex items-center justify-center overflow-hidden transition-transform duration-150 hover:scale-105"
          style={{
            transform: isBlinking ? "scaleY(0.08)" : "scaleY(1)",
            transition: "transform 0.15s ease-in-out",
          }}
        >
          {/* Pupil */}
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0D0F14] relative flex items-center justify-center shadow-inner"
            style={{
              transform: `translate(${leftPupil.x}px, ${leftPupil.y}px)`,
              transition: "transform 0.08s ease-out",
            }}
          >
            {/* Pupil Glint & Tag */}
            <div className="absolute top-2.5 left-2.5 w-3 h-3 rounded-full bg-white/80" />
            <div className="text-[10px] font-mono font-bold tracking-wider text-volt">
              01
            </div>
          </div>
        </div>

        {/* Right Eye */}
        <div
          ref={rightEyeRef}
          className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#E5E7EB] border-4 border-[#08090C] shadow-[0_12px_32px_rgba(0,0,0,0.6)] flex items-center justify-center overflow-hidden transition-transform duration-150 hover:scale-105"
          style={{
            transform: isBlinking ? "scaleY(0.08)" : "scaleY(1)",
            transition: "transform 0.15s ease-in-out",
          }}
        >
          {/* Pupil */}
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0D0F14] relative flex items-center justify-center shadow-inner"
            style={{
              transform: `translate(${rightPupil.x}px, ${rightPupil.y}px)`,
              transition: "transform 0.08s ease-out",
            }}
          >
            {/* Pupil Glint & Tag */}
            <div className="absolute top-2.5 left-2.5 w-3 h-3 rounded-full bg-white/80" />
            <div className="text-[10px] font-mono font-bold tracking-wider text-volt">
              02
            </div>
          </div>
        </div>
      </div>

      {/* Subtitle Caption */}
      <div className="mt-4 font-mono text-[11px] text-editorial-dim tracking-wider uppercase text-center">
        REAL-TIME MULTIPLAYER CODE RADAR
      </div>
    </div>
  );
}

