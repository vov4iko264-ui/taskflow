"use client";

import { AppHeader } from "./AppHeader";
import { TaskManager } from "./TaskManager";

export function TaskApp() {
  return (
    <div className="app-backdrop min-h-screen flex flex-col">
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 flex-1 flex flex-col">
        <AppHeader />
        <main className="flex-1 py-6">
          <TaskManager />
        </main>
        <footer className="py-5 text-center text-xs text-muted-foreground">
          TaskFlow · Personal Task Manager
        </footer>
      </div>
    </div>
  );
}
