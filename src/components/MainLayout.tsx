"use client";

import { useState, useEffect } from "react";
import { BottomNav } from "./BottomNav";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [playerName, setPlayerName] = useState("أحمد محمد");
  
  useEffect(() => {
    const savedName = localStorage.getItem("player_name");
    if (savedName) setPlayerName(savedName);

    // Listen for storage changes to update name in real-time if changed in settings
    const handleStorage = () => {
      const name = localStorage.getItem("player_name");
      if (name) setPlayerName(name);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Check periodically or use a custom event if storage event doesn't fire on same tab
  useEffect(() => {
      const interval = setInterval(() => {
        const name = localStorage.getItem("player_name");
        if (name && name !== playerName) setPlayerName(name);
      }, 1000);
      return () => clearInterval(interval);
  }, [playerName]);

  // Hide layout on specific pages like splash or quiz play
  const isSplash = pathname === "/splash";
  const isQuiz = pathname.startsWith("/quiz/play");

  if (isSplash || isQuiz) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 transition-colors duration-300">
      <header className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-primary">
            <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed" />
            <AvatarFallback>{playerName[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground leading-none">مرحباً بعودتك 👋</span>
            <span className="text-lg font-bold leading-tight">{playerName}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors">
            <Bell size={20} />
          </button>
          <Link href="/settings" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors">
            <Settings size={20} />
          </Link>
        </div>
      </header>

      <main className="px-6">{children}</main>

      <BottomNav />
    </div>
  );
}
