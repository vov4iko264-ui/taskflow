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
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (username: string) => {
        const user: User = {
          id: generateUserId(),
          username: username.trim() || "Guest",
          createdAt: new Date().toISOString(),
        };
        set({ user, isAuthenticated: true });
        return user;
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "taskflow-auth",
    }
  )
);
