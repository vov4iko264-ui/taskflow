"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Intro splash screen shown when the app first loads.
 *
 * Sequence:
 *  1. Black screen fades in instantly
 *  2. Logo scales up from 0.6 → 1 and fades in (0–300ms)
 *  3. Logo pulses twice (300–1500ms)
 *  4. Hold briefly (1500–1800ms)
 *  5. Entire splash fades out (1800–2200ms)
 *  6. Reveals the app / login underneath
 */
export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Total animation duration before starting the exit fade
    const holdTimer = setTimeout(() => {
      setVisible(false);
    }, 1700);

    // Call onComplete after the exit fade finishes
    const doneTimer = setTimeout(() => {
      onComplete();
    }, 2200);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* Logo with scale-up + double pulse */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{
              scale: [0.6, 1, 1.12, 1, 1.12, 1],
              opacity: [0, 1, 1, 1, 1, 1],
            }}
            transition={{
              duration: 1.5,
              times: [0, 0.15, 0.4, 0.6, 0.8, 1],
              ease: "easeInOut",
            }}
            className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/50"
          >
            <CheckCircle2
              className="w-12 h-12 text-primary-foreground"
              strokeWidth={2.5}
            />
          </motion.div>

          {/* Subtle glow under the logo */}
          <motion.div
            className="absolute w-48 h-48 rounded-full bg-primary/20 blur-3xl"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.6, 0.4, 0.6, 0.4], scale: [0.5, 1, 1.1, 1, 1.1] }}
            transition={{
              duration: 1.5,
              times: [0, 0.15, 0.4, 0.6, 0.8],
              ease: "easeInOut",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
