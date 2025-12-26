"use client";

import React, { memo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BarChart2, Play, ShoppingBag, Bug } from "lucide-react";
import { cn } from "@/lib/utils";

export const BottomNav = memo(function BottomNav() {
  const pathname = usePathname();

    const navItems = [
      { href: "/", icon: Home, label: "الرئيسية" },
      { href: "/reports", icon: BarChart2, label: "التقارير" },
      { href: "/select-questions", icon: Play, label: "لعب", isCenter: true },
      { href: "/store", icon: ShoppingBag, label: "المتجر" },
      { href: "/review", icon: Bug, label: "الأخطاء" },
    ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-8 pt-4 bg-background/80 backdrop-blur-lg border-t border-white/5">
      <div className="max-w-md mx-auto flex items-center justify-between relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="absolute left-1/2 -translate-x-1/2 -top-12 flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white shadow-lg shadow-primary/40 transition-transform active:scale-95"
              >
                <Icon size={32} fill="currentColor" />
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                isActive ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon size={24} />
              <span className="text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
