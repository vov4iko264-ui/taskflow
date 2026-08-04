"use client";

import { useState } from "react";
import { AppHeader } from "./AppHeader";
import { TaskManager } from "./TaskManager";
import { AnimatedBackground } from "./AnimatedBackground";
import { SettingsPanel } from "./SettingsPanel";

export function TaskApp() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="h-full w-full overflow-hidden relative">
      {/* Background — fixed to viewport, doesn't scroll */}
      <AnimatedBackground variant="fixed" />

      {/* Flex container: main content + settings sidebar.
          When settings open, the sidebar takes width and the main content
          shrinks naturally. Both animate smoothly via Framer Motion. */}
      <div className="relative z-10 flex h-full w-full">
        {/* Main content — shrinks when settings panel opens */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <header className="shrink-0">
            <AppHeader
              settingsOpen={settingsOpen}
              onToggleSettings={() => setSettingsOpen((v) => !v)}
            />
          </header>

          <main className="flex-1 overflow-y-auto scrollbar-none">
            <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-6">
              <TaskManager />
            </div>
          </main>

          <footer className="shrink-0 border-t border-border/60 backdrop-blur bg-background/70 py-4 text-center text-xs text-muted-foreground">
            TaskFlow · Personal Task Manager
          </footer>
        </div>

        {/* Settings sidebar — slides in from the right, pushes main content left */}
        <SettingsPanel
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      </div>
    </div>
  );
}
