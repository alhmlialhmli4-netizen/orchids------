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
    hasAppLoaded: boolean;
    setHasAppLoaded: (val: boolean) => void;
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
    const [hasAppLoaded, setHasAppLoaded] = useState(false);
  
    // Initialize from cache
    useEffect(() => {
      const cachedUser = localStorage.getItem("user_cache");
      const cachedSettings = localStorage.getItem("settings_cache");
      const sessionLoaded = sessionStorage.getItem("app_has_loaded");
      
      if (sessionLoaded) {
        setHasAppLoaded(true);
      }
      
      if (cachedUser) {
        setUser(JSON.parse(cachedUser));
        setLoading(false);
      }
      if (cachedSettings) setSettings(JSON.parse(cachedSettings));
    }, []);
  
    const refreshUser = useCallback(async () => {
      try {
        const res = await fetch("/api/user", { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        if (data && !data.error) {
          setUser(data);
          localStorage.setItem("user_cache", JSON.stringify(data));
        }
      } catch (err) {
        console.error("Failed to fetch user:", err instanceof Error ? err.message : err);
      }
    }, []);
  
    const refreshSettings = useCallback(async () => {
      try {
        const res = await fetch("/api/settings", { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        if (data && !data.error) {
          setSettings(data);
          localStorage.setItem("settings_cache", JSON.stringify(data));
        }
      } catch (err) {
        console.error("Failed to fetch settings:", err instanceof Error ? err.message : err);
      }
    }, []);
  
    useEffect(() => {
      const init = async () => {
        try {
          await Promise.all([refreshUser(), refreshSettings()]);
        } finally {
          setLoading(false);
        }
      };
      init();
  
      const interval = setInterval(refreshUser, 30000);
      return () => clearInterval(interval);
    }, [refreshUser, refreshSettings]);
  
    const updateUser = async (updates: Partial<UserData>) => {
      const optimisticUser = user ? { ...user, ...updates } : null;
      if (optimisticUser) {
        setUser(optimisticUser);
        localStorage.setItem("user_cache", JSON.stringify(optimisticUser));
      }
      try {
        const res = await fetch("/api/user", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (data && !data.error) {
          setUser(data);
          localStorage.setItem("user_cache", JSON.stringify(data));
        }
      } catch (err) {
        console.error("Failed to update user:", err);
        refreshUser();
      }
    };
  
    const updateSettings = async (updates: Partial<AppSettings>) => {
      const optimisticSettings = settings ? { ...settings, ...updates } : null;
      if (optimisticSettings) {
        setSettings(optimisticSettings);
        localStorage.setItem("settings_cache", JSON.stringify(optimisticSettings));
      }
      try {
        const res = await fetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (data && !data.error) {
          setSettings(data);
          localStorage.setItem("settings_cache", JSON.stringify(data));
        }
      } catch (err) {
        console.error("Failed to update settings:", err);
        refreshSettings();
      }
    };
  
    return (
      <UserContext.Provider value={{ 
        user, 
        settings, 
        loading, 
        hasAppLoaded,
        setHasAppLoaded,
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
