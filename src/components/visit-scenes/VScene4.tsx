"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { useAudio } from "@/components/AudioSystem";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { MotionDrawingBanner } from "@/components/visit-scenes/MotionDrawingBanner";

interface SceneProps {
  showSubtext?: boolean;
  fastMode?: boolean;
}

export const VScene4: React.FC<SceneProps> = ({ showSubtext = true, fastMode = false }) => {
  const { play, stop, fade, isReady } = useAudio();
  const audioTriggered = useRef(false);

  useEffect(() => {
    if (isReady && !audioTriggered.current) {
      audioTriggered.current = true;

      // 1. Stop alert beeps immediately
      stop("alert-beep");

      // 2. Play access-granted chime
      play("access-granted");

      // 3. Play background celebration music
      const musicTimer = setTimeout(() => {
        play("celebration-music");
      }, 800);

      // 4. Smoothly fade celebration music down to complete silence by the end
      const fadeTimer = setTimeout(() => {
        fade("celebration-music", 0.35, 0, fastMode ? 3000 : 4000);
      }, fastMode ? 2000 : 4500);

      // 5. Hard stop on audio once fade is complete to ensure 100% total silence
      const stopAllTimer = setTimeout(() => {
        stop("celebration-music");
        stop("ambient-hum");
      }, fastMode ? 5200 : 8800);

      return () => {
        clearTimeout(musicTimer);
        clearTimeout(fadeTimer);
        clearTimeout(stopAllTimer);
      };
    }
  }, [isReady, play, stop, fade, fastMode]);

  // Handle banner completion: trigger a single subtle confetti shower
  const handleBannerComplete = useCallback(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 80,
        origin: { y: 0.8, x: 0.5 },
        colors: ["#3FA66E", "#FFFFFF", "#22D3EE", "#2D8254"],
        disableForReducedMotion: true,
      });
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <motion.div 
      className="w-full h-screen relative overflow-hidden select-none bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {/* Full-Screen General Control Room Welcome Screen + Visitor Pass QR (2x2 Bezel-Safe) */}
      <MotionDrawingBanner 
        speedMultiplier={fastMode ? 0.65 : 1.0}
        showSubtext={showSubtext}
        onFormComplete={handleBannerComplete}
      />
    </motion.div>
  );
};
