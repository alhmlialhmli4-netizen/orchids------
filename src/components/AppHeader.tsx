"use client";

import React, { memo } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Settings, Star, Coins, Gem, Zap } from "lucide-react";
import Link from "next/link";

interface AppHeaderProps {
  user: any;
  loading: boolean;
}

export const AppHeader = memo(function AppHeader({ user, loading }: AppHeaderProps) {
  const playerName = user?.username || "المتسابق";
  const points = user?.points || 0;
  const coins = user?.coins || 0;
  const gems = user?.gems || 0;
  const level = user?.level || 1;

  return (
    <header className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-primary ring-2 ring-primary/20">
            {loading && !user ? (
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
            {loading && !user ? (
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
        <StatItem icon={<Star size={12} className="text-primary" fill="currentColor" />} value={points} />
        <StatItem icon={<Coins size={12} className="text-orange-500" fill="currentColor" />} value={coins} />
        <StatItem icon={<Gem size={12} className="text-purple-500" fill="currentColor" />} value={gems} />
        <StatItem icon={<Zap size={12} className="text-red-500" fill="currentColor" />} label="Lvl" value={level} />
      </div>
    </header>
  );
});

function StatItem({ icon, value, label }: { icon: React.ReactNode; value: number | string; label?: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 rounded-full border border-white/5 shrink-0">
      <div className="w-5 h-5 rounded-full bg-background/50 flex items-center justify-center">
        {icon}
      </div>
      <span className="text-xs font-black tabular-nums">
        {label ? `${label} ${value}` : (typeof value === 'number' ? value.toLocaleString() : value)}
      </span>
    </div>
  );
}
