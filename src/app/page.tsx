"use client";

import { useSyncExternalStore } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginScreen } from "@/components/taskflow/LoginScreen";
import { TaskApp } from "@/components/taskflow/TaskApp";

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
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!hydrated) {
    // Skeleton placeholder — same shell, no content flash
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return isAuthenticated ? <TaskApp /> : <LoginScreen />;
}
