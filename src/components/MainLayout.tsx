"use client";

import { BottomNav } from "./BottomNav";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Hide layout on specific pages like splash or quiz play
  const isSplash = pathname === "/splash";
  const isQuiz = pathname.startsWith("/quiz/play");

  if (isSplash || isQuiz) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background text-foreground pb-32">
      <header className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 border-2 border-primary">
            <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" />
            <AvatarFallback>أ</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground leading-none">مرحباً بعودتك 👋</span>
            <span className="text-lg font-bold leading-tight">أحمد محمد</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-white transition-colors">
            <Bell size={20} />
          </button>
          <Link href="/settings" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-white transition-colors">
            <Settings size={20} />
          </Link>
        </div>
      </header>

      <main className="px-6">{children}</main>

      <BottomNav />
    </div>
  );
}
