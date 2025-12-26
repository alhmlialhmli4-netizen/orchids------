"use client";

import { useState, useEffect } from "react";
import { ChevronRight, Palette, Gamepad2, Volume2, Database, RotateCcw, Edit2, Check, Music, BellRing, Info, HelpCircle, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useTheme } from "next-themes";
import { toast } from "sonner";

export default function SettingsPage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Persistence logic
  const [difficulty, setDifficulty] = useState("medium");
  const [questionTime, setQuestionTime] = useState(30);
  const [volume, setVolume] = useState([80]);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [hintsEnabled, setHintsEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [playerName, setPlayerName] = useState("أحمد محمد");

  useEffect(() => {
    setMounted(true);
    // Load from localStorage
    const savedDifficulty = localStorage.getItem("quiz_difficulty");
    if (savedDifficulty) setDifficulty(savedDifficulty);

    const savedTime = localStorage.getItem("quiz_time");
    if (savedTime) setQuestionTime(parseInt(savedTime));

    const savedVolume = localStorage.getItem("quiz_volume");
    if (savedVolume) setVolume([parseInt(savedVolume)]);

    const savedAuto = localStorage.getItem("quiz_auto_advance");
    if (savedAuto) setAutoAdvance(savedAuto === "true");

    const savedHints = localStorage.getItem("quiz_hints");
    if (savedHints) setHintsEnabled(savedHints === "true");

    const savedMusic = localStorage.getItem("quiz_music");
    if (savedMusic) setMusicEnabled(savedMusic === "true");

    const savedEffects = localStorage.getItem("quiz_effects");
    if (savedEffects) setEffectsEnabled(savedEffects === "true");

    const savedName = localStorage.getItem("player_name");
    if (savedName) setPlayerName(savedName);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("quiz_difficulty", difficulty);
    localStorage.setItem("quiz_time", questionTime.toString());
    localStorage.setItem("quiz_volume", volume[0].toString());
    localStorage.setItem("quiz_auto_advance", autoAdvance.toString());
    localStorage.setItem("quiz_hints", hintsEnabled.toString());
    localStorage.setItem("quiz_music", musicEnabled.toString());
    localStorage.setItem("quiz_effects", effectsEnabled.toString());
    localStorage.setItem("player_name", playerName);
  }, [difficulty, questionTime, volume, autoAdvance, hintsEnabled, musicEnabled, effectsEnabled, playerName, mounted]);

  const themes = [
    { id: "light", name: "Light", desc: "فاتح", color: "bg-zinc-100", icon: <Sun size={14} className="text-orange-500" /> },
    { id: "dark", name: "Dark", desc: "غامق", color: "bg-zinc-900", icon: <Moon size={14} className="text-blue-400" /> },
    { id: "dark-red", name: "Crimson", desc: "أحمر داكن", color: "bg-red-950" },
    { id: "forest", name: "Forest", desc: "غابة خضراء", color: "bg-emerald-950" },
    { id: "midnight", name: "Midnight", desc: "أزرق ليلي", color: "bg-blue-950" },
  ];

  const handleReset = () => {
    setTheme("dark-red");
    setDifficulty("medium");
    setQuestionTime(30);
    setVolume([80]);
    setAutoAdvance(true);
    setHintsEnabled(true);
    setMusicEnabled(false);
    setEffectsEnabled(true);
    setPlayerName("أحمد محمد");
    toast.success("تم إعادة تعيين جميع الإعدادات");
  };

  if (!mounted) return null;

  const currentTheme = themes.find(t => t.id === theme) || themes[2];

  return (
    <div className="space-y-8 py-4 pb-12" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-foreground transition-transform hover:scale-110">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl font-bold">الإعدادات</h1>
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground">
          <HelpCircle size={20} />
        </div>
      </div>

      {/* Profile Section */}
      <div className="space-y-4">
        <label className="text-sm font-bold text-muted-foreground flex justify-start">اسم اللاعب</label>
        <div className="relative group">
           <div className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-secondary rounded-full border-2 border-primary/20 flex items-center justify-center overflow-hidden z-10">
             <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center relative">
                   <div className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-background" />
                </div>
             </div>
             <button className="absolute inset-0 bg-primary/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Edit2 size={16} className="text-white" />
             </button>
           </div>
           <Input 
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            className="h-14 bg-secondary border-none rounded-2xl text-right pr-20 font-bold text-xl focus-visible:ring-1 focus-visible:ring-primary/50 transition-all"
            placeholder="أدخل اسمك هنا"
           />
        </div>
      </div>

      {/* Themes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-start gap-2 text-muted-foreground">
          <Palette size={18} className="text-primary" />
          <span className="font-bold text-foreground">المظهر والثيمات</span>
        </div>
        
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTheme(t.id);
                toast.info(`تم تغيير الثيم إلى ${t.name}`);
              }}
              className={cn(
                "relative flex flex-col items-center gap-2 p-1 rounded-2xl border-2 transition-all hover:scale-105 active:scale-95",
                (theme === t.id || (t.id === 'light' && theme === 'light') || (t.id === 'dark' && theme === 'dark')) ? "border-primary bg-primary/5" : "border-transparent bg-secondary/20"
              )}
            >
              <div className={cn("w-full aspect-[3/4] rounded-xl overflow-hidden relative border border-white/10 shadow-sm", t.color)}>
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                    {t.icon}
                </div>
                {(theme === t.id) && (
                  <div className="absolute top-2 right-2 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold animate-in zoom-in duration-300">
                    نشط
                  </div>
                )}
              </div>
              <div className="text-center pb-2">
                <p className="text-[10px] font-bold">{t.name}</p>
                <p className="text-[8px] text-muted-foreground">{t.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Game Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">إعدادات اللعب</span>
          <Gamepad2 size={18} className="text-primary" />
        </div>

        <div className="space-y-3 bg-card p-4 rounded-3xl border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
               {["easy", "medium", "hard"].map((d) => (
                 <button
                   key={d}
                   onClick={() => setDifficulty(d)}
                   className={cn(
                     "px-3 py-1 rounded-lg text-[10px] font-bold border transition-all",
                     difficulty === d ? "bg-primary text-white border-primary" : "bg-secondary text-muted-foreground border-transparent"
                   )}
                 >
                   {d === "easy" ? "سهل" : d === "medium" ? "متوسط" : "صعب"}
                 </button>
               ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">مستوى الصعوبة</span>
              <Info size={14} className="text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="flex gap-2">
              {[15, 30, 60].map((t) => (
                <button
                  key={t}
                  onClick={() => setQuestionTime(t)}
                  className={cn(
                    "w-10 h-8 rounded-lg text-[10px] font-bold border transition-all",
                    questionTime === t ? "bg-primary text-white border-primary" : "bg-secondary text-muted-foreground border-transparent"
                  )}
                >
                  {t}ث
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">وقت السؤال</span>
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                 <RotateCcw size={16} className="text-primary" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <Switch 
                checked={autoAdvance} 
                onCheckedChange={setAutoAdvance} 
            />
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-sm font-bold">الانتقال التلقائي</p>
                <p className="text-[10px] text-muted-foreground">بعد الإجابة مباشرة</p>
              </div>
              <ChevronRight size={18} className="text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <Switch 
                checked={hintsEnabled} 
                onCheckedChange={setHintsEnabled} 
            />
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold">تفعيل التلميحات</p>
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                 <HelpCircle size={16} className="text-primary" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Audio Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">الصوت والمؤثرات</span>
          <Volume2 size={18} className="text-primary" />
        </div>

        <div className="space-y-3 bg-card p-4 rounded-3xl border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <Switch 
                checked={musicEnabled} 
                onCheckedChange={setMusicEnabled} 
            />
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">الموسيقى الخلفية</span>
              <Music size={18} className="text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Switch 
                checked={effectsEnabled} 
                onCheckedChange={setEffectsEnabled} 
            />
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">المؤثرات الصوتية</span>
              <BellRing size={18} className="text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-4 pt-4">
             <div className="flex justify-between items-center text-[10px] font-bold text-muted-foreground">
               <span>{volume}%</span>
               <span>مستوى الصوت</span>
             </div>
             <Slider 
              value={volume} 
              onValueChange={setVolume} 
              max={100} 
              step={1} 
              className="py-4" 
             />
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="space-y-4">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">إدارة البيانات</span>
          <Database size={18} className="text-primary" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="secondary" className="h-20 rounded-2xl flex flex-col gap-1 hover:bg-primary/10 transition-colors">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <RotateCcw size={16} className="text-primary rotate-180" />
            </div>
            <span className="text-xs font-bold">استيراد الأسئلة</span>
          </Button>
          <Button variant="secondary" className="h-20 rounded-2xl flex flex-col gap-1 hover:bg-primary/10 transition-colors">
             <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <RotateCcw size={16} className="text-primary" />
            </div>
            <span className="text-xs font-bold">تصدير الأسئلة</span>
          </Button>
        </div>
      </div>

      {/* Reset */}
      <Button 
        variant="ghost" 
        onClick={handleReset}
        className="w-full text-primary hover:text-primary hover:bg-primary/10 gap-2 font-bold py-6"
      >
        <RotateCcw size={18} />
        إعادة تعيين جميع الإعدادات
      </Button>

      {/* Footer info */}
      <div className="text-center space-y-1 py-4 opacity-30">
        <p className="text-[10px] font-bold uppercase tracking-widest">الإصدار 2.4.0 (Build 104)</p>
        <p className="text-[10px]">DramaStream Edu © 2024</p>
      </div>
    </div>
  );
}
