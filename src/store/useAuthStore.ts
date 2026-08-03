"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  username: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  /**
   * Known accounts keyed by username (lowercased). This lets a returning user
   * pick up their existing task list instead of being issued a new ID every
   * time they sign in.
   */
  accountsByUsername: Record<string, User>;
  login: (username: string) => User;
  logout: () => void;
}

function generateUserId(): string {
  // Generate a test account ID like TF-XXXX-XXXX-XXXX
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const block = (n: number) =>
    Array.from({ length: n }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");

  return `TF-${block(4)}-${block(4)}-${block(4)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      accountsByUsername: {},
      login: (username: string) => {
        const trimmed = username.trim() || "Guest";
        const key = trimmed.toLowerCase();

        // Reuse an existing account if we've seen this username before —
        // that way the user keeps the same ID (and the same task list).
        const existing = get().accountsByUsername[key];
        const user: User = existing ?? {
          id: generateUserId(),
          username: trimmed,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          user,
          isAuthenticated: true,
          accountsByUsername: {
            ...state.accountsByUsername,
            [key]: user,
          },
        }));
        return user;
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "taskflow-auth",
    }
  )
);
