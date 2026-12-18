"use client";

import React, { useState, useEffect, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { visitorCopy } from "@/lib/visitorCopy";

interface MotionDrawingBannerProps {
  onFormComplete?: () => void;
  speedMultiplier?: number;
  showSubtext?: boolean;
}

export const MotionDrawingBanner: React.FC<MotionDrawingBannerProps> = ({
  onFormComplete,
  speedMultiplier = 1.0,
  showSubtext = true,
}) => {
  // scanProgress runs from 0 to 100%
  const [scanProgress, setScanProgress] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const completedRef = useRef(false);
  const onFormCompleteRef = useRef(onFormComplete);
  onFormCompleteRef.current = onFormComplete;

  const [qrUrl, setQrUrl] = useState("/visit/pass");
  useEffect(() => {
    if (typeof window !== "undefined") {
      setQrUrl(`${window.location.origin}/visit/pass`);
    }
  }, []);

  useEffect(() => {
    // Laser sweep duration: ~1.3s in Fast Mode, ~2.0s in 30s Standard Mode
    // Runs strictly once on mount (never restarts on parent re-renders)
    const durationMs = Math.round(2000 * speedMultiplier);
    const startTime = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(100, (elapsed / durationMs) * 100);
      setScanProgress(progress);

      if (progress >= 100) {
        setIsLocked(true);
        if (!completedRef.current) {
          completedRef.current = true;
          onFormCompleteRef.current?.();
        }
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [speedMultiplier]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#04090B] flex items-center justify-center select-none">
      {/* Holographic Background Grid & Tech Lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25 z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(63, 166, 110, 0.16) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(63, 166, 110, 0.16) 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
        }}
      />

      {/* Soft Emerald/Cyan Control Room Ambient Glow */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(circle at 25% 50%, rgba(63, 166, 110, 0.18) 0%, transparent 55%), radial-gradient(circle at 75% 50%, rgba(34, 211, 238, 0.12) 0%, transparent 55%)",
        }}
      />

      {/* Hardware-accelerated clip-path laser reveal of the 2x2 Bezel-Safe General Welcome Screen */}
      <div
        className="absolute inset-0 w-full h-full z-10 will-change-[clip-path]"
        style={{
          clipPath: isLocked ? "none" : `inset(0 ${Math.max(0, 100 - scanProgress)}% 0 0)`,
        }}
      >
        {/* 2x2 Bezel-Safe Grid: Left Half (Screens 1 & 3) | Right Half (Screens 2 & 4) */}
        <div className="w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 px-8 md:px-14">
          {/* LEFT HALF: Welcome Headline split cleanly across Top-Left and Bottom-Left */}
          <div className="flex flex-col h-full text-left">
            {/* Top-Left Screen (0% to 50% Y) */}
            <div className="h-1/2 flex flex-col justify-end pb-7 gap-4">
              <div className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/50 shadow-[0_0_25px_rgba(63,166,110,0.25)]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-xs md:text-sm font-bold text-emerald-300 tracking-widest uppercase">
                  ✓ ACCESS GRANTED — CLEARANCE VERIFIED
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-mono text-sm md:text-lg text-cyan-300/80 uppercase tracking-[0.25em] font-semibold">
                  WELCOME TO THE
                </span>
                <h1 className="font-sans text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.05] drop-shadow-[0_0_25px_rgba(255,255,255,0.18)]">
                  CWAR SUPPLY CHAIN
                </h1>
              </div>
            </div>

            {/* Bottom-Left Screen (50% to 100% Y) */}
            <div className="h-1/2 flex flex-col justify-start pt-7 pb-14 gap-5">
              <h2 className="font-sans text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-emerald-400 leading-[1.05] text-glow-green">
                CONTROL ROOM
              </h2>

              <div className="w-28 h-1 bg-gradient-to-r from-emerald-400 via-cyan-400 to-transparent rounded-full" />

              {showSubtext && (
                <div className="flex flex-col gap-2 max-w-xl">
                  <p className="font-mono text-lg md:text-2xl font-bold text-white tracking-[0.2em] uppercase">
                    {visitorCopy.reveal.subtext1}
                  </p>
                  <p className="font-mono text-xs md:text-base text-gray-300/85 tracking-widest uppercase">
                    {visitorCopy.reveal.subtext2}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT HALF: Incident Clearance Card (Top-Right) + Visitor Pass QR (Bottom-Right) */}
          <div className="flex flex-col h-full items-center lg:items-start">
            {/* Top-Right Screen (0% to 50% Y): Official Clearance Summary */}
            <div className="h-1/2 w-full flex flex-col justify-end pb-7">
              <div className="w-full max-w-lg border border-emerald-500/35 bg-black/65 p-5 md:p-6 rounded-xl shadow-[0_0_40px_rgba(63,166,110,0.14)] backdrop-blur-md flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-gray-800 pb-2.5">
                  <span className="font-mono text-[10px] md:text-xs text-gray-400 uppercase tracking-widest">
                    OFFICIAL INCIDENT REPORT
                  </span>
                  <span className="font-mono text-[10px] md:text-xs text-emerald-400 font-bold tracking-wider">
                    SYS-LOG: #VISIT-CLEAR
                  </span>
                </div>

                <div className="font-mono text-sm md:text-base text-white/80 font-bold tracking-wide">
                  {visitorCopy.finale.incidentTitle}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-3 py-1 rounded bg-emerald-500/15 border border-emerald-500/50 font-mono text-sm md:text-lg font-black text-emerald-400 text-glow-green tracking-wider">
                    {visitorCopy.finale.statusLine}
                  </span>
                  <span className="px-3 py-1 rounded bg-cyan-500/10 border border-cyan-400/40 font-mono text-sm md:text-lg font-black text-white tracking-wider">
                    {visitorCopy.finale.outcomeLine}
                  </span>
                </div>

                <div className="font-mono text-xs md:text-sm text-gray-400 border-t border-gray-800/80 pt-2.5">
                  {visitorCopy.finale.hostedLine}
                </div>
              </div>
            </div>

            {/* Bottom-Right Screen (50% to 100% Y): Digital Visitor Pass QR Code */}
            <div className="h-1/2 w-full flex flex-col justify-start pt-7 pb-14">
              <div className="w-full max-w-lg border border-emerald-500/35 bg-black/65 p-5 md:p-6 rounded-xl shadow-[0_0_40px_rgba(63,166,110,0.14)] backdrop-blur-md flex items-center gap-5 md:gap-6">
                <div className="bg-[#F2E9DD] p-3 rounded-xl shadow-[0_0_25px_rgba(63,166,110,0.25)] border-2 border-emerald-500/40 flex-shrink-0">
                  <QRCodeSVG value={qrUrl} size={118} fgColor="#061114" />
                </div>

                <div className="flex flex-col gap-2 text-left">
                  <span className="font-mono text-[10px] md:text-xs text-emerald-400 uppercase tracking-widest font-bold">
                    DIGITAL VISITOR PASS
                  </span>
                  <span className="font-mono text-sm md:text-lg font-black text-white tracking-wide leading-snug">
                    {visitorCopy.finale.qrPrompt}
                  </span>
                  <span className="font-mono text-[10px] md:text-xs text-gray-400 leading-relaxed">
                    Scan with your phone camera to view &amp; save your Control Room visitor pass.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sweeping Full-Height Laser Beam with Cyan/Emerald Edge Bloom */}
      {!isLocked && scanProgress < 100 && (
        <div
          className="absolute top-0 bottom-0 z-20 pointer-events-none"
          style={{
            left: `${scanProgress}%`,
            transform: "translateX(-50%)",
          }}
        >
          {/* Core Razor Laser Line */}
          <div className="w-[3px] h-full bg-cyan-200 shadow-[0_0_15px_#22d3ee,0_0_30px_#34d399,0_0_50px_rgba(63,166,110,0.9)]" />

          {/* Glowing Laser Halo */}
          <div className="absolute top-0 bottom-0 -left-8 w-16 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent blur-md" />

          {/* Top and Bottom Target Guides on Laser Beam */}
          <div className="absolute top-2 -left-2 w-5 h-2.5 border-t-2 border-x border-cyan-300 font-mono text-[9px] text-cyan-300 flex items-center justify-center">
            ▼
          </div>
          <div className="absolute bottom-2 -left-2 w-5 h-2.5 border-b-2 border-x border-cyan-300 font-mono text-[9px] text-cyan-300 flex items-center justify-center">
            ▲
          </div>
        </div>
      )}

      {/* Tactical HUD Header Overlays (discreet in corners, zero obstruction) */}
      <div className="absolute top-3 left-4 md:left-8 z-30 font-mono text-[10px] md:text-xs text-emerald-400/90 tracking-widest flex items-center gap-2 pointer-events-none bg-black/60 px-3 py-1 rounded border border-emerald-500/30 backdrop-blur-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>CWAR CONTROL ROOM // WELCOME PROTOCOL</span>
      </div>

      <div className="absolute top-3 right-4 md:right-8 z-30 font-mono text-[10px] md:text-xs tracking-widest pointer-events-none bg-black/60 px-3 py-1 rounded border border-emerald-500/30 backdrop-blur-sm">
        {isLocked ? (
          <span className="text-emerald-400 font-bold">✓ ACCESS GRANTED</span>
        ) : (
          <span className="text-cyan-300">SYNTHESIS: {Math.round(scanProgress)}%</span>
        )}
      </div>

      {/* Subtle Ambient Scanline Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/[0.015] to-transparent pointer-events-none z-20" />
    </div>
  );
};
