"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

interface UserData {
  id: number;
  username: string;
  avatar: string;
  points: number;
  coins: number;
  gems: number;
  level: number;
  exp: number;
  streak: number;
}

interface AppSettings {
  id: number;
  theme: string;
  difficulty: string;
  questionTime: number;
  volume: number;
  autoAdvance: boolean;
  hintsEnabled: boolean;
  musicEnabled: boolean;
  effectsEnabled: boolean;
}

interface UserContextType {
  user: UserData | null;
  settings: AppSettings | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  updateUser: (updates: Partial<UserData>) => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
      try {
        const res = await fetch("/api/user", { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await res.text();
          console.error("Non-JSON response:", text.substring(0, 100));
          throw new Error("Received non-JSON response from /api/user");
        }
        const data = await res.json();
        if (data && !data.error) {
          setUser(data);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err instanceof Error ? err.message : err);
      }
    }, []);

    const refreshSettings = useCallback(async () => {
      try {
        const res = await fetch("/api/settings", { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Received non-JSON response from /api/settings");
        }
        const data = await res.json();
        if (data && !data.error) {
          setSettings(data);
        }
      } catch (err) {
        console.error("Failed to fetch settings:", err instanceof Error ? err.message : err);
      }
    }, []);

    useEffect(() => {
      const init = async () => {
        // Set a safety timeout to ensure loading is set to false even if requests hang
        const timeoutId = setTimeout(() => {
          setLoading(false);
        }, 3000); // 3 seconds timeout

        try {
          await Promise.all([refreshUser(), refreshSettings()]);
        } finally {
          clearTimeout(timeoutId);
          setLoading(false);
        }
      };
      init();


    // Polling every 30 seconds instead of 5 to reduce load
    const interval = setInterval(refreshUser, 30000);
    return () => clearInterval(interval);
  }, [refreshUser, refreshSettings]);

  const updateUser = async (updates: Partial<UserData>) => {
    // Optimistic update
    if (user) setUser({ ...user, ...updates });
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data && !data.error) setUser(data);
    } catch (err) {
      console.error("Failed to update user:", err);
      refreshUser(); // Revert on error
    }
  };

  const updateSettings = async (updates: Partial<AppSettings>) => {
    // Optimistic update
    if (settings) setSettings({ ...settings, ...updates });
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data && !data.error) setSettings(data);
    } catch (err) {
      console.error("Failed to update settings:", err);
      refreshSettings(); // Revert on error
    }
  };

  return (
    <UserContext.Provider value={{ 
      user, 
      settings, 
      loading, 
      refreshUser, 
      refreshSettings,
      updateUser,
      updateSettings
    }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUserData = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUserData must be used within a UserProvider");
  }
  return context;
};
