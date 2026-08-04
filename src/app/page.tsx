"use client";

import { useState } from "react";
import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginScreen } from "@/components/taskflow/LoginScreen";
import { TaskApp } from "@/components/taskflow/TaskApp";
import { SplashScreen } from "@/components/taskflow/SplashScreen";

// Detects whether we're on the client after hydration, to avoid SSR/CSR
// mismatches caused by zustand persist (localStorage is only available client-side).
const emptySubscribe = () => () => {};
function getSnapshot() {
  return true;
}
function getServerSnapshot() {
  return false;
}
function useHydrated() {
  return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);
}

export default function Home() {
  const hydrated = useHydrated();
  const [splashDone, setSplashDone] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!hydrated) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black overflow-hidden">
        <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* App / Login underneath — splash overlays on top */}
      <AnimatePresence mode="wait">
        {isAuthenticated ? (
          <motion.div
            key="app"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: splashDone ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <TaskApp />
          </motion.div>
        ) : (
          <motion.div
            key="login"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: splashDone ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <LoginScreen />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Splash overlay — fades out to reveal the app */}
      {!splashDone && <SplashScreen onComplete={() => setSplashDone(true)} />}
    </div>
  );
}
