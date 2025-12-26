"use client";

import { MainLayoutWrapper } from "./MainLayoutWrapper";
import { usePathname } from "next/navigation";
import { useUserData } from "@/components/user-provider";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useUserData();

  // Hide layout on specific pages like splash or quiz play
  const isSplash = pathname === "/splash";
  const isQuiz = pathname.startsWith("/quiz/play");

  if (isSplash || isQuiz) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background text-foreground pb-32 transition-colors duration-300" dir="rtl">
      <AppHeader user={user} loading={loading} />

      <main className="px-6">{children}</main>

      <BottomNav />
    </div>
  );
}
