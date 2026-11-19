"use client";

import { motion } from "framer-motion";

interface MarqueeRibbonProps {
  inverted?: boolean;
}

export function MarqueeRibbon({ inverted = false }: MarqueeRibbonProps) {
  const items = [
    "REAL-TIME 1V1 COMBAT",
    "CRDT COLLABORATIVE RUNNER",
    "<50MS LATENCY",
    "B2B RECRUITER RADAR",
    "CODE & DRAW WHITEBOARD",
    "RATING-VERIFIED TALENT",
    "ZERO STOCK TEMPLATES",
    "AUTHENTIC ENGINEERING",
  ];

  return (
    <div className="relative w-full overflow-hidden py-4 select-none bg-canvas-subtle border-y border-canvas-hairline">
      {/* Track 1 */}
      <div className="flex w-max animate-marquee">
        {Array.from({ length: 4 }).flatMap((_, loopIdx) =>
          items.map((text, idx) => (
            <div key={`${loopIdx}-${idx}`} className="flex items-center mx-6 gap-6">
              <span className="font-display text-lg sm:text-2xl font-bold tracking-wider text-editorial-white flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-volt" />
                {text}
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-editorial-dim">
                [//SYS_0{idx + 1}]
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

