"use client";

import { useState, useEffect } from "react";
import { X, Timer, Flame, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function QuizPage() {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const options = [
    { id: "a", text: "المشتري", letter: "أ" },
    { id: "b", text: "المريخ", letter: "ب" },
    { id: "c", text: "زحل", letter: "ج" },
    { id: "d", text: "الزهرة", letter: "د" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-6 flex flex-col">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 text-orange-500 border border-orange-500/20">
            <Flame size={16} fill="currentColor" />
            <span className="text-xs font-black tracking-tighter">5</span>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">علوم • المستوى 3</p>
            <h2 className="text-xl font-black">النظام الشمسي</h2>
          </div>
          <Link href="/">
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground hover:text-white transition-colors">
              <X size={20} />
            </button>
          </Link>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-primary font-black text-sm">pts 1,250</span>
            <span className="text-xs text-muted-foreground font-bold">السؤال 5/10</span>
          </div>
          <Progress value={50} className="h-2 bg-secondary" />
        </div>
      </div>

      {/* Timer */}
      <div className="flex justify-center mt-8">
        <div className="px-6 py-2 rounded-2xl bg-secondary/50 border border-white/5 flex items-center gap-3">
          <Timer size={20} className="text-primary" />
          <span className="text-xl font-black tabular-nums">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
        </div>
      </div>

      {/* Question Content */}
      <div className="flex-1 flex flex-col mt-8 space-y-6">
        <div className="relative aspect-[16/10] rounded-[2.5rem] overflow-hidden border border-white/10 group">
          <img 
            src="https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?q=80&w=1000&auto=format&fit=crop" 
            className="w-full h-full object-cover"
            alt="Mars"
          />
          <div className="absolute bottom-4 right-4 bg-primary px-3 py-1 rounded-lg text-[10px] font-bold shadow-xl">
            سؤال مصور
          </div>
        </div>

        <h3 className="text-2xl font-black text-center leading-tight">
          أي كوكب في نظامنا الشمسي يُعرف بشكل أساسي باسم "الكوكب الأحمر"؟
        </h3>

        <div className="grid gap-3 pt-4">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedOption(opt.id)}
              className={cn(
                "group relative flex items-center justify-between p-4 rounded-[2rem] border-2 transition-all h-20",
                selectedOption === opt.id 
                  ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10" 
                  : "border-transparent bg-secondary/50 hover:bg-secondary"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                  selectedOption === opt.id ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                )}>
                  {opt.letter}
                </div>
                <span className={cn(
                  "text-lg font-bold transition-all",
                  selectedOption === opt.id ? "text-primary" : "text-foreground"
                )}>
                  {opt.text}
                </span>
              </div>
              
              <div className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                selectedOption === opt.id ? "border-primary bg-primary" : "border-muted-foreground/20"
              )}>
                {selectedOption === opt.id && <CheckCircle2 size={14} className="text-white" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Action */}
      <div className="pt-8">
        <Link href="/review">
          <Button 
            disabled={!selectedOption}
            className="w-full h-16 rounded-[2.5rem] bg-primary text-xl font-black shadow-2xl shadow-primary/20 gap-3 group"
          >
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
            تأكيد الإجابة
          </Button>
        </Link>
      </div>
    </div>
  );
}
