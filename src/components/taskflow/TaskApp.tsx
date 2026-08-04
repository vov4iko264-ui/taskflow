"use client";

import { AppHeader } from "./AppHeader";
import { TaskManager } from "./TaskManager";
import { AnimatedBackground } from "./AnimatedBackground";

export function TaskApp() {
  return (
    <div className="h-full w-full flex flex-col overflow-hidden relative">
      {/* Background — fixed to viewport, doesn't scroll */}
      <AnimatedBackground variant="fixed" />

      {/* Header — pinned at the top */}
      <header className="relative z-20 shrink-0">
        <AppHeader />
      </header>

      {/* Scrollable body — fills the rest of the viewport, no visible scrollbar */}
      <main className="relative z-10 flex-1 overflow-y-auto scrollbar-none">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-6">
          <TaskManager />
        </div>
      </main>

      {/* Footer — pinned to the bottom */}
      <footer className="relative z-20 shrink-0 border-t border-border/60 backdrop-blur bg-background/70 py-4 text-center text-xs text-muted-foreground">
        TaskFlow · Personal Task Manager
      </footer>
    </div>
  );
}
