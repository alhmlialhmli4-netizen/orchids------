"use client";

import { useState, useEffect } from "react";
import { BottomNav } from "./BottomNav";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  Bell, 
  Settings, 
  Star, 
  Coins, 
  Gem, 
  Zap 
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUserData } from "@/components/user-provider";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useUserData();

    const playerName = user?.username || "المتسابق";
    const points = user?.points || 0;
    const coins = user?.coins || 0;
    const gems = user?.gems || 0;

    // Hide layout on specific pages like splash or quiz play
    const isSplash = pathname === "/splash";
    const isQuiz = pathname.startsWith("/quiz/play");

    if (isSplash || isQuiz) return <>{children}</>;

    return (
      <div className="min-h-screen bg-background text-foreground pb-32 transition-colors duration-300" dir="rtl">
        <header className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12 border-2 border-primary ring-2 ring-primary/20">
                {loading ? (
                  <div className="w-full h-full bg-secondary animate-pulse" />
                ) : (
                  <>
                    <AvatarImage src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed"} />
                    <AvatarFallback className="bg-secondary">{playerName[0]}</AvatarFallback>
                  </>
                )}
              </Avatar>
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground leading-none text-right">مرحباً بعودتك 👋</span>
                {loading ? (
                  <div className="h-6 w-24 bg-secondary animate-pulse rounded mt-1" />
                ) : (
                  <span className="text-lg font-bold leading-tight">
                    {playerName}
                  </span>
                )}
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
        </div>

        {/* User Stats Summary */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full border border-white/5 shrink-0">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
              <Star size={12} className="text-primary" fill="currentColor" />
            </div>
            <span className="text-xs font-black tabular-nums">{points.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full border border-white/5 shrink-0">
            <div className="w-5 h-5 rounded-full bg-orange-500/20 flex items-center justify-center">
              <Coins size={12} className="text-orange-500" fill="currentColor" />
            </div>
            <span className="text-xs font-black tabular-nums">{coins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full border border-white/5 shrink-0">
            <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center">
              <Gem size={12} className="text-purple-500" fill="currentColor" />
            </div>
            <span className="text-xs font-black tabular-nums">{gems.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full border border-white/5 shrink-0">
            <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center">
              <Zap size={12} className="text-red-500" fill="currentColor" />
            </div>
            <span className="text-xs font-black tabular-nums">Lvl {user?.level || 1}</span>
          </div>
        </div>
      </header>

      <main className="px-6">{children}</main>

      <BottomNav />
    </div>
  );
}
