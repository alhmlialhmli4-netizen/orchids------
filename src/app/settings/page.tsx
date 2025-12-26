"use client";

import { useState, useEffect } from "react";
import { ChevronRight, Palette, Gamepad2, Volume2, Database, RotateCcw, Edit2, Check, Music, BellRing, Info, HelpCircle, Moon, Sun, Download, Loader2, Camera, ShieldCheck, Zap, Crown, Sparkles } from "lucide-react";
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
  const [avatar, setAvatar] = useState("");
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
          
          // Validate theme before setting it
          const validThemes = ["light", "dark", "charcoal", "emerald", "royal", "dark-red"];
          if (settings.theme && validThemes.includes(settings.theme)) {
            setTheme(settings.theme);
          } else if (settings.theme === "default") {
            // If it's "default", sync DB with the currently resolved theme or default
            setTheme("dark-red");
            saveSettings({ theme: "dark-red" });
          }
        }

        if (user && !user.error) {
          setPlayerName(user.username || "سارة");
          setAvatar(user.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop");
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

  const saveUserData = async (data: any) => {
    try {
      await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (err) {
      console.error("Failed to save user data:", err);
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
    saveUserData({ username: name });
  };

  const handleAvatarChange = () => {
    const newAvatar = prompt("أدخل رابط الصورة الجديدة:", avatar);
    if (newAvatar && newAvatar.startsWith("http")) {
      setAvatar(newAvatar);
      saveUserData({ avatar: newAvatar });
      toast.success("تم تحديث صورة الملف الشخصي");
    }
  };

  const themes = [
    { id: "light", name: "أبيض احترافي", desc: "هادئ ومنظم", color: "bg-white", icon: <Sun className="text-orange-500" /> },
    { id: "dark", name: "أسود فخم", desc: "مريح للعين", color: "bg-zinc-900", icon: <Moon className="text-blue-400" /> },
    { id: "charcoal", name: "فحم وذهب", desc: "لمسة ملكية", color: "bg-[#1c1c1e]", icon: <Crown className="text-amber-500" /> },
    { id: "emerald", name: "زمردي هادئ", desc: "أناقة الطبيعة", color: "bg-[#061a15]", icon: <Sparkles className="text-emerald-500" /> },
    { id: "royal", name: "أرجواني ملكي", desc: "إبداع وتميز", color: "bg-[#140b2a]", icon: <Zap className="text-purple-500" /> },
    { id: "dark-red", name: "أحمر عميق", desc: "قوة وحماس", color: "bg-[#0f0505]", icon: <Palette className="text-red-500" /> },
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
      theme: "dark-red",
      difficulty: "medium",
      questionTime: 30,
      volume: 80,
      autoAdvance: true,
      hintsEnabled: true,
      musicEnabled: false,
      effectsEnabled: true,
    };

    setTheme("dark-red");
    setDifficulty("medium");
    setQuestionTime(30);
    setVolume([80]);
    setAutoAdvance(true);
    setHintsEnabled(true);
    setMusicEnabled(false);
    setEffectsEnabled(true);
    setPlayerName("سارة");
    setAvatar("https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop");
    
    await Promise.all([
      saveSettings(defaultSettings),
      saveUserData({ username: "سارة", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" })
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
      <input 
        type="file" 
        id="import-questions" 
        className="hidden" 
        accept=".json"
        onChange={handleImport}
      />
      
      {/* Profile Section with Avatar */}
      <div className="flex flex-col items-center gap-6 py-6 bg-card rounded-[2.5rem] border border-border/50 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-primary/10 to-transparent" />
        
        <div className="relative group mt-4">
          <div className="w-28 h-28 rounded-full border-4 border-background shadow-2xl overflow-hidden ring-4 ring-primary/20 transition-transform group-hover:scale-105 duration-300">
            <img 
              src={avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"} 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
          <button 
            onClick={handleAvatarChange}
            className="absolute bottom-0 right-0 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center border-4 border-background shadow-lg hover:scale-110 active:scale-95 transition-all"
          >
            <Camera size={18} />
          </button>
        </div>

        <div className="w-full px-8 space-y-2">
           <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
             <ShieldCheck size={14} className="text-primary" />
             <span className="text-[10px] font-bold uppercase tracking-widest">معلومات اللاعب</span>
           </div>
           <div className="relative">
             <Input 
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onBlur={(e) => handlePlayerNameChange(e.target.value)}
              className="h-14 bg-secondary/50 border-none rounded-2xl text-center font-bold text-xl focus-visible:ring-2 focus-visible:ring-primary/30 transition-all"
              placeholder="اسم اللاعب"
             />
             <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/30">
               <Edit2 size={16} />
             </div>
           </div>
        </div>
      </div>

        {/* Themes Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-start gap-2 text-muted-foreground">
            <Palette size={18} className="text-primary" />
            <span className="font-bold text-foreground">الثيمات والمظهر الاحترافي</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id);
                  saveSettings({ theme: t.id });
                  toast.info(`تم تفعيل ثيم ${t.name}`);
                }}
                className={cn(
                  "relative flex items-center gap-4 p-4 rounded-3xl border-2 transition-all group overflow-hidden",
                  (theme === t.id) 
                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
                    : "border-border bg-card hover:border-primary/30 hover:bg-secondary/30"
                )}
              >
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner", t.color)}>
                  <div className="opacity-80 group-hover:scale-110 transition-transform">
                    {t.icon}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{t.name}</p>
                  <p className="text-[10px] text-muted-foreground">{t.desc}</p>
                </div>
                {theme === t.id && (
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center shadow-lg animate-in zoom-in duration-300">
                    <Check size={14} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

      {/* Game Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-start gap-2 text-muted-foreground">
          <Gamepad2 size={18} className="text-primary" />
          <span className="font-bold text-foreground">تفضيلات اللعب</span>
        </div>

        <div className="space-y-1 bg-card rounded-[2rem] border border-border/50 shadow-sm divide-y divide-border/30 overflow-hidden">
            <div className="flex items-center justify-between p-5">
              <div className="flex gap-1.5">
               {["easy", "medium", "hard"].map((d) => (
                   <button
                     key={d}
                     onClick={() => handleDifficultyChange(d)}
                     className={cn(
                       "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                       difficulty === d 
                        ? "bg-primary text-white shadow-md shadow-primary/20" 
                        : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                     )}
                   >
                     {d === "easy" ? "سهل" : d === "medium" ? "متوسط" : "صعب"}
                   </button>
                 ))}
              </div>
              <span className="text-sm font-bold">مستوى الصعوبة</span>
            </div>

            <div className="flex items-center justify-between p-5">
              <div className="flex gap-1.5">
                {[15, 30, 60].map((t) => (
                  <button
                    key={t}
                    onClick={() => handleTimeChange(t)}
                    className={cn(
                      "w-12 h-10 rounded-xl text-xs font-bold transition-all",
                      questionTime === t 
                        ? "bg-primary text-white shadow-md shadow-primary/20" 
                        : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                    )}
                  >
                    {t}ث
                  </button>
                ))}
              </div>
              <span className="text-sm font-bold">وقت السؤال</span>
            </div>

            <div className="flex items-center justify-between p-5">
              <Switch 
                  checked={autoAdvance} 
                  onCheckedChange={handleAutoAdvanceChange} 
              />
              <div className="text-right">
                  <p className="text-sm font-bold">الانتقال التلقائي</p>
                  <p className="text-[10px] text-muted-foreground">التوجه للسؤال التالي فور الإجابة</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-5">
              <Switch 
                  checked={hintsEnabled} 
                  onCheckedChange={handleHintsChange} 
              />
              <p className="text-sm font-bold">تفعيل التلميحات الذكية</p>
            </div>
        </div>
      </div>

        {/* Audio Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-start gap-2 text-muted-foreground">
            <Volume2 size={18} className="text-primary" />
            <span className="font-bold text-foreground">الصوت والموسيقى</span>
          </div>

          <div className="space-y-4 bg-card p-6 rounded-[2rem] border border-border/50 shadow-sm">
            <div className="flex items-center justify-between">
              <Switch 
                  checked={musicEnabled} 
                  onCheckedChange={handleMusicChange} 
              />
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold">الموسيقى الهادئة</span>
                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Music size={18} className="text-primary" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Switch 
                  checked={effectsEnabled} 
                  onCheckedChange={handleEffectsChange} 
              />
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold">المؤثرات التفاعلية</span>
                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <BellRing size={18} className="text-primary" />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/30">
               <div className="flex justify-between items-center">
                 <span className="text-sm font-bold text-primary">{volume}%</span>
                 <span className="text-sm font-bold">مستوى الصوت العام</span>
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
        <div className="flex items-center justify-start gap-2 text-muted-foreground">
          <Database size={18} className="text-primary" />
          <span className="font-bold text-foreground">البيانات والنسخ الاحتياطي</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button 
            variant="secondary" 
            className="h-28 rounded-3xl flex flex-col gap-3 hover:bg-primary/5 hover:border-primary/20 border border-transparent transition-all group"
            onClick={() => document.getElementById('import-questions')?.click()}
          >
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Download size={24} className="text-primary rotate-180" />
            </div>
            <span className="text-xs font-bold">استيراد الأسئلة</span>
          </Button>
          <Button 
            variant="secondary" 
            className="h-28 rounded-3xl flex flex-col gap-3 hover:bg-primary/5 hover:border-primary/20 border border-transparent transition-all group"
            onClick={handleExport}
          >
             <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Download size={24} className="text-primary" />
            </div>
            <span className="text-xs font-bold">تصدير الأسئلة</span>
          </Button>
        </div>
      </div>

      {/* Reset */}
      <div className="pt-4">
        <Button 
          variant="ghost" 
          onClick={handleReset}
          className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 gap-2 font-bold py-10 border-2 border-dashed border-destructive/20 rounded-[2rem] transition-all"
        >
          <RotateCcw size={20} />
          إعادة تعيين كافة الإعدادات والعودة للوضع الافتراضي
        </Button>
      </div>

      {/* Footer info */}
      <div className="text-center space-y-2 py-6">
        <div className="flex items-center justify-center gap-2 opacity-30">
          <div className="h-[1px] w-8 bg-foreground" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em]">DramaStream Premium v2.5.0</p>
          <div className="h-[1px] w-8 bg-foreground" />
        </div>
        <p className="text-[10px] opacity-20">تطوير DramaStream Edu © 2024 - جميع الحقوق محفوظة</p>
      </div>

      {/* Floating Back Button (Since we removed the header) */}
      <Link 
        href="/" 
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/40 hover:scale-110 active:scale-95 transition-all z-50 border-4 border-background"
      >
        <ChevronRight size={32} />
      </Link>
    </div>
  );
}
