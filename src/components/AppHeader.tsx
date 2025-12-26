"use client";

import React, { memo, useMemo } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Settings, Star, Coins, Gem, Zap, Trophy, Crown, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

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
  const exp = user?.exp || 0;
  const nextLevelExp = 500;
  const progress = (exp / nextLevelExp) * 100;

  const rank = useMemo(() => {
    if (level >= 41) return { name: "أسطورة", icon: <Crown className="text-yellow-400" size={14} />, color: "text-yellow-400" };
    if (level >= 31) return { name: "خبير", icon: <Trophy className="text-orange-400" size={14} />, color: "text-orange-400" };
    if (level >= 21) return { name: "محترف", icon: <ShieldCheck className="text-blue-400" size={14} />, color: "text-blue-400" };
    if (level >= 11) return { name: "مستكشف", icon: <Star className="text-emerald-400" size={14} />, color: "text-emerald-400" };
    return { name: "مبتدئ", icon: <Zap className="text-purple-400" size={14} />, color: "text-purple-400" };
  }, [level]);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl border-b border-white/5 pt-6 pb-4 px-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar className="w-14 h-14 border-2 border-primary/50 ring-4 ring-primary/10 shadow-2xl">
              {loading && !user ? (
                <div className="w-full h-full bg-secondary animate-pulse" />
              ) : (
                <>
                  <AvatarImage src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed"} />
                  <AvatarFallback className="bg-secondary">{playerName[0]}</AvatarFallback>
                </>
              )}
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center border-2 border-background text-[10px] font-black text-white shadow-lg">
              {level}
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className={cn("text-[10px] font-black uppercase tracking-wider", rank.color)}>
                {rank.name}
              </span>
              {rank.icon}
            </div>
            {loading && !user ? (
              <div className="h-7 w-28 bg-secondary animate-pulse rounded mt-1" />
            ) : (
              <span className="text-xl font-black leading-tight bg-gradient-to-l from-foreground to-foreground/70 bg-clip-text text-transparent">
                {playerName}
              </span>
            )}
          </div>
        </div>
          <div className="flex gap-2">
            <Link href="/notifications" className="relative w-11 h-11 flex items-center justify-center rounded-2xl bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all active:scale-95 border border-white/5">
              <Bell size={22} />
              <UnreadBadge />
            </Link>
            <Link href="/settings" className="w-11 h-11 flex items-center justify-center rounded-2xl bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all active:scale-95 border border-white/5">
              <Settings size={22} />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
        {/* Level Progress */}
        <div className="flex-1 bg-secondary/30 rounded-2xl p-2 px-3 border border-white/5 flex items-center gap-3">
          <div className="flex flex-col flex-1 gap-1">
            <div className="flex justify-between items-center px-0.5">
              <span className="text-[10px] font-bold text-muted-foreground">XP للرتبة التالية</span>
              <span className="text-[10px] font-black tabular-nums">{exp}/{nextLevelExp}</span>
            </div>
            <Progress value={progress} className="h-2 bg-background/50 overflow-hidden">
               <div 
                 className="h-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(var(--primary),0.5)]" 
                 style={{ width: `${progress}%` }} 
               />
            </Progress>
          </div>
        </div>

        {/* Currency Quick View */}
        <div className="flex items-center gap-2">
          <QuickStat icon={<Gem size={14} className="text-purple-500" fill="currentColor" />} value={gems} color="bg-purple-500/10" />
          <QuickStat icon={<Coins size={14} className="text-orange-500" fill="currentColor" />} value={coins} color="bg-orange-500/10" />
        </div>
      </div>
    </header>
  );
});

function UnreadBadge() {
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    const checkNotifications = async () => {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          const data = await res.json();
          const unread = data.filter((n: any) => !n.isRead).length;
          setUnreadCount(unread);
        }
      } catch (e) {}
    };
    checkNotifications();
    const interval = setInterval(checkNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  if (unreadCount === 0) return null;

  return (
    <div className="absolute -top-1 -left-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 border-background animate-bounce">
      {unreadCount > 9 ? "+9" : unreadCount}
    </div>
  );
}

function QuickStat({ icon, value, color }: { icon: React.ReactNode; value: number; color: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-white/5 shadow-inner", color)}>
      <span className="text-xs font-black tabular-nums">{value.toLocaleString()}</span>
      {icon}
    </div>
  );
}
