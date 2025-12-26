"use client";

import { useState, useEffect } from "react";
import { ChevronRight, Palette, Gamepad2, Volume2, Database, RotateCcw, Edit2, Check, Music, BellRing, Info, HelpCircle, Moon, Sun, Download, Loader2 } from "lucide-react";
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
  const [playerName, setPlayerName] = useState("سارة");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    
    // Load from Database
    const loadSettings = async () => {
      try {
        const [settingsRes, userRes] = await Promise.all([
          fetch("/api/settings"),
          fetch("/api/user")
        ]);
        
        const settings = await settingsRes.json();
        const user = await userRes.json();

        if (settings && !settings.error) {
          setDifficulty(settings.difficulty || "medium");
          setQuestionTime(settings.questionTime || 30);
          setVolume([settings.volume || 80]);
          setAutoAdvance(settings.autoAdvance !== undefined ? settings.autoAdvance : true);
          setHintsEnabled(settings.hintsEnabled !== undefined ? settings.hintsEnabled : true);
          setMusicEnabled(settings.musicEnabled !== undefined ? settings.musicEnabled : false);
          setEffectsEnabled(settings.effectsEnabled !== undefined ? settings.effectsEnabled : true);
          if (settings.theme) setTheme(settings.theme);
        }

        if (user && !user.error) {
          setPlayerName(user.username || "سارة");
        }
      } catch (err) {
        console.error("Failed to load settings from DB:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [setTheme]);

  const saveSettings = async (updates: any) => {
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
    } catch (err) {
      console.error("Failed to save settings:", err);
    }
  };

  const savePlayerName = async (name: string) => {
    try {
      await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name }),
      });
    } catch (err) {
      console.error("Failed to save player name:", err);
    }
  };

  const handleDifficultyChange = (d: string) => {
    setDifficulty(d);
    saveSettings({ difficulty: d });
  };

  const handleTimeChange = (t: number) => {
    setQuestionTime(t);
    saveSettings({ questionTime: t });
  };

  const handleVolumeChange = (v: number[]) => {
    setVolume(v);
    saveSettings({ volume: v[0] });
  };

  const handleAutoAdvanceChange = (checked: boolean) => {
    setAutoAdvance(checked);
    saveSettings({ autoAdvance: checked });
  };

  const handleHintsChange = (checked: boolean) => {
    setHintsEnabled(checked);
    saveSettings({ hintsEnabled: checked });
  };

  const handleMusicChange = (checked: boolean) => {
    setMusicEnabled(checked);
    saveSettings({ musicEnabled: checked });
  };

  const handleEffectsChange = (checked: boolean) => {
    setEffectsEnabled(checked);
    saveSettings({ effectsEnabled: checked });
  };

  const handlePlayerNameChange = (name: string) => {
    setPlayerName(name);
    savePlayerName(name);
  };

  const themes = [
    { id: "light", name: "Professional Light", desc: "أبيض ناصع", color: "bg-zinc-50", icon: <Sun size={14} className="text-orange-500" /> },
    { id: "dark", name: "Midnight Pro", desc: "أزرق عميق", color: "bg-[#0a0a0c]", icon: <Moon size={14} className="text-blue-400" /> },
    { id: "charcoal", name: "Charcoal Gold", desc: "رمادي وفخامة", color: "bg-[#1c1c1e]", icon: <Palette size={14} className="text-amber-500" /> },
    { id: "emerald", name: "Emerald Slate", desc: "أخضر زمردي", color: "bg-[#061a15]", icon: <Palette size={14} className="text-emerald-500" /> },
    { id: "royal", name: "Royal Purple", desc: "بنفسجي ملكي", color: "bg-[#140b2a]", icon: <Palette size={14} className="text-purple-500" /> },
  ];

  const handleExport = async () => {
    try {
      const res = await fetch("/api/questions");
      const questions = await res.json();
      
      if (!questions || questions.length === 0) {
        toast.error("لا توجد أسئلة لتصديرها");
        return;
      }
      const blob = new Blob([JSON.stringify(questions)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `quiz_questions_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("تم تصدير الأسئلة بنجاح");
    } catch (err) {
      toast.error("فشل في تصدير الأسئلة");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        const questions = JSON.parse(content);
        
        if (!Array.isArray(questions)) throw new Error("Format error");

        // Import questions one by one via API
        for (const q of questions) {
          await fetch("/api/questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(q),
          });
        }
        
        toast.success("تم استيراد الأسئلة بنجاح");
      } catch (err) {
        toast.error("ملف غير صالح، يرجى التأكد من صيغة JSON");
      }
    };
    reader.readAsText(file);
  };

  const handleReset = async () => {
    const defaultSettings = {
      theme: "dark",
      difficulty: "medium",
      questionTime: 30,
      volume: 80,
      autoAdvance: true,
      hintsEnabled: true,
      musicEnabled: false,
      effectsEnabled: true,
    };

    setTheme("dark");
    setDifficulty("medium");
    setQuestionTime(30);
    setVolume([80]);
    setAutoAdvance(true);
    setHintsEnabled(true);
    setMusicEnabled(false);
    setEffectsEnabled(true);
    setPlayerName("سارة");
    
    await Promise.all([
      saveSettings(defaultSettings),
      savePlayerName("سارة")
    ]);

    toast.success("تم إعادة تعيين جميع الإعدادات");
  };

  if (!mounted || loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="text-muted-foreground font-bold">جاري تحميل الإعدادات...</p>
    </div>
  );

  return (
    <div className="space-y-8 py-4 pb-12" dir="rtl">
      {/* Hidden File Input for Import */}
      <input 
        type="file" 
        id="import-questions" 
        className="hidden" 
        accept=".json"
        onChange={handleImport}
      />
      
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
              onBlur={(e) => handlePlayerNameChange(e.target.value)}
              className="h-14 bg-secondary border-none rounded-2xl text-right pr-20 font-bold text-xl focus-visible:ring-1 focus-visible:ring-primary/50 transition-all"
              placeholder="أدخل اسمك هنا"
             />
          </div>
        </div>

        {/* Themes Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-start gap-2 text-muted-foreground">
            <Palette size={18} className="text-primary" />
            <span className="font-bold text-foreground">المظهر والثيمات الاحترافية</span>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id);
                  saveSettings({ theme: t.id });
                  toast.info(`تم تفعيل ثيم ${t.name}`);
                }}
                className={cn(
                  "relative flex flex-col items-center gap-2 p-1 rounded-2xl border-2 transition-all hover:scale-105 active:scale-95 group",
                  (theme === t.id) ? "border-primary bg-primary/5 shadow-lg" : "border-transparent bg-secondary/20 hover:bg-secondary/40"
                )}
              >

              <div className={cn("w-full aspect-[4/3] rounded-xl overflow-hidden relative border border-white/10 shadow-inner", t.color)}>
                <div className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity">
                    {t.icon}
                </div>
                {(theme === t.id) && (
                  <div className="absolute inset-0 border-2 border-primary rounded-xl" />
                )}
                {(theme === t.id) && (
                  <div className="absolute top-2 right-2 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold animate-in zoom-in duration-300 shadow-xl">
                    <Check size={8} className="inline mr-0.5" /> نشط
                  </div>
                )}
              </div>
              <div className="text-center pb-2">
                <p className="text-[10px] font-bold truncate max-w-[80px]">{t.name}</p>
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
                     onClick={() => handleDifficultyChange(d)}
                     className={cn(
                       "px-3 py-1 rounded-lg text-[10px] font-bold border transition-all",
                       difficulty === d ? "bg-primary text-white border-primary shadow-md" : "bg-secondary text-muted-foreground border-transparent"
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
                    onClick={() => handleTimeChange(t)}
                    className={cn(
                      "w-10 h-8 rounded-lg text-[10px] font-bold border transition-all",
                      questionTime === t ? "bg-primary text-white border-primary shadow-md" : "bg-secondary text-muted-foreground border-transparent"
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
                  onCheckedChange={handleAutoAdvanceChange} 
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
                  onCheckedChange={handleHintsChange} 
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
                  onCheckedChange={handleMusicChange} 
              />
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">الموسيقى الخلفية</span>
                <Music size={18} className="text-muted-foreground" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Switch 
                  checked={effectsEnabled} 
                  onCheckedChange={handleEffectsChange} 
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
                onValueChange={handleVolumeChange} 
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
          <Button 
            variant="secondary" 
            className="h-24 rounded-2xl flex flex-col gap-2 hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20"
            onClick={() => document.getElementById('import-questions')?.click()}
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Download size={20} className="text-primary rotate-180" />
            </div>
            <span className="text-xs font-bold">استيراد الأسئلة</span>
          </Button>
          <Button 
            variant="secondary" 
            className="h-24 rounded-2xl flex flex-col gap-2 hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20"
            onClick={handleExport}
          >
             <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Download size={20} className="text-primary" />
            </div>
            <span className="text-xs font-bold">تصدير الأسئلة</span>
          </Button>
        </div>
      </div>

      {/* Reset */}
      <Button 
        variant="ghost" 
        onClick={handleReset}
        className="w-full text-primary hover:text-primary hover:bg-primary/10 gap-2 font-bold py-8 border-2 border-dashed border-primary/20 rounded-3xl"
      >
        <RotateCcw size={18} />
        إعادة تعيين كافة الإعدادات للمصنع
      </Button>

      {/* Footer info */}
      <div className="text-center space-y-1 py-4 opacity-30">
        <p className="text-[10px] font-bold uppercase tracking-widest">الإصدار 2.4.0 (Build 104)</p>
        <p className="text-[10px]">DramaStream Edu © 2024</p>
      </div>
    </div>
  );
}
