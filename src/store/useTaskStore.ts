"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskFilter = "all" | "active" | "completed";

interface TaskState {
  tasks: Task[];
  filter: TaskFilter;
  searchQuery: string;
  addTask: (title: string, description: string) => void;
  updateTask: (id: string, title: string, description: string) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  setFilter: (filter: TaskFilter) => void;
  setSearchQuery: (query: string) => void;
}

function generateTaskId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      filter: "all",
      searchQuery: "",
      addTask: (title, description) => {
        const now = new Date().toISOString();
        const newTask: Task = {
          id: generateTaskId(),
          title: title.trim(),
          description: description.trim(),
          completed: false,
          createdAt: now,
          updatedAt: now,
        };
        set({ tasks: [newTask, ...get().tasks] });
      },
      updateTask: (id, title, description) => {
        const now = new Date().toISOString();
        set({
          tasks: get().tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  title: title.trim(),
                  description: description.trim(),
                  updatedAt: now,
                }
              : task
          ),
        });
      },
      deleteTask: (id) =>
        set({ tasks: get().tasks.filter((task) => task.id !== id) }),
      toggleTask: (id) =>
        set({
          tasks: get().tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  completed: !task.completed,
                  updatedAt: new Date().toISOString(),
                }
              : task
          ),
        }),
      setFilter: (filter) => set({ filter }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
    }),
    {
      name: "taskflow-tasks",
    }
  )
);
