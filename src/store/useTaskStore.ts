"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Task {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskFilter = "all" | "active" | "completed";

interface TaskState {
  /**
   * Tasks are stored per-account in a dictionary keyed by ownerId (account ID).
   * This way each account has its own isolated task list that survives
   * logout / re-login under a different account.
   */
  tasksByOwner: Record<string, Task[]>;
  filter: TaskFilter;
  searchQuery: string;

  /** Returns tasks belonging to a given ownerId. */
  getTasksFor: (ownerId: string) => Task[];
  /** Switches the active account context — resets transient UI state. */
  bindToAccount: () => void;
  addTask: (ownerId: string, title: string, description: string) => void;
  updateTask: (ownerId: string, id: string, title: string, description: string) => void;
  deleteTask: (ownerId: string, id: string) => void;
  toggleTask: (ownerId: string, id: string) => void;
  setFilter: (filter: TaskFilter) => void;
  setSearchQuery: (query: string) => void;
}

function generateTaskId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasksByOwner: {},
      filter: "all",
      searchQuery: "",

      getTasksFor: (ownerId) => get().tasksByOwner[ownerId] ?? [],

      bindToAccount: () => {
        // Reset transient UI state when the active account changes,
        // so filters/search from the previous user don't bleed over.
        set({ filter: "all", searchQuery: "" });
      },

      addTask: (ownerId, title, description) => {
        const now = new Date().toISOString();
        const newTask: Task = {
          id: generateTaskId(),
          ownerId,
          title: title.trim(),
          description: description.trim(),
          completed: false,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          tasksByOwner: {
            ...state.tasksByOwner,
            [ownerId]: [newTask, ...(state.tasksByOwner[ownerId] ?? [])],
          },
        }));
      },

      updateTask: (ownerId, id, title, description) => {
        const now = new Date().toISOString();
        set((state) => {
          const list = state.tasksByOwner[ownerId] ?? [];
          return {
            tasksByOwner: {
              ...state.tasksByOwner,
              [ownerId]: list.map((task) =>
                task.id === id
                  ? {
                      ...task,
                      title: title.trim(),
                      description: description.trim(),
                      updatedAt: now,
                    }
                  : task
              ),
            },
          };
        });
      },

      deleteTask: (ownerId, id) =>
        set((state) => {
          const list = state.tasksByOwner[ownerId] ?? [];
          return {
            tasksByOwner: {
              ...state.tasksByOwner,
              [ownerId]: list.filter((task) => task.id !== id),
            },
          };
        }),

      toggleTask: (ownerId, id) =>
        set((state) => {
          const list = state.tasksByOwner[ownerId] ?? [];
          return {
            tasksByOwner: {
              ...state.tasksByOwner,
              [ownerId]: list.map((task) =>
                task.id === id
                  ? {
                      ...task,
                      completed: !task.completed,
                      updatedAt: new Date().toISOString(),
                    }
                  : task
              ),
            },
          };
        }),

      setFilter: (filter) => set({ filter }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
    }),
    {
      name: "taskflow-tasks-v2",
    }
  )
);
