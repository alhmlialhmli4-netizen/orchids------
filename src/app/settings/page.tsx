"use client";

import { useState } from "react";
import { ChevronRight, Palette, Gamepad2, Volume2, Database, RotateCcw, Edit2, Check, Music, BellRing, Info, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function SettingsPage() {
  const [selectedTheme, setSelectedTheme] = useState("dark-red");
  const [difficulty, setDifficulty] = useState("medium");
  const [questionTime, setQuestionTime] = useState(30);
  const [volume, setVolume] = useState([80]);

  const themes = [
    { id: "forest", name: "Forest", desc: "غابة خضراء", color: "bg-emerald-900" },
    { id: "midnight", name: "Midnight", desc: "أزرق ليلي", color: "bg-blue-900" },
    { id: "dark-red", name: "Dark Red", desc: "الافتراضي", color: "bg-red-900", active: true },
  ];

  return (
    <div className="space-y-8 py-4 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl font-bold">الإعدادات</h1>
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground">
          <HelpCircle size={20} />
        </div>
      </div>

      {/* Profile Section */}
      <div className="space-y-4">
        <label className="text-sm font-bold text-muted-foreground flex justify-end">اسم اللاعب</label>
        <div className="relative group">
           <div className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-secondary rounded-full border-2 border-primary/20 flex items-center justify-center overflow-hidden">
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
            defaultValue="أحمد محمد" 
            className="h-14 bg-secondary border-none rounded-2xl text-left pl-20 font-bold text-xl focus-visible:ring-1 focus-visible:ring-primary/50"
           />
        </div>
      </div>

      {/* Themes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">المظهر والثيمات</span>
          <Palette size={18} className="text-primary" />
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => setSelectedTheme(theme.id)}
              className={cn(
                "relative flex flex-col items-center gap-2 p-1 rounded-2xl border-2 transition-all",
                selectedTheme === theme.id ? "border-primary bg-primary/5" : "border-transparent"
              )}
            >
              <div className={cn("w-full aspect-[3/4] rounded-xl overflow-hidden relative", theme.color)}>
                {selectedTheme === theme.id && (
                  <div className="absolute top-2 right-2 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold">
                    نشط
                  </div>
                )}
              </div>
              <div className="text-center pb-2">
                <p className="text-[10px] font-bold">{theme.name}</p>
                <p className="text-[8px] text-muted-foreground">{theme.desc}</p>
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

        <div className="space-y-3 bg-card/50 p-4 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between">
            <div className="bg-secondary px-3 py-1.5 rounded-xl text-xs font-bold">متوسط</div>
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
            <Switch defaultChecked />
            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-sm font-bold">الانتقال التلقائي</p>
                <p className="text-[10px] text-muted-foreground">بعد الإجابة مباشرة</p>
              </div>
              <ChevronRight size={18} className="text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <Switch defaultChecked />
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

        <div className="space-y-3 bg-card/50 p-4 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between">
            <Switch />
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">الموسيقى الخلفية</span>
              <Music size={18} className="text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Switch defaultChecked />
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
      <Button variant="ghost" className="w-full text-primary hover:text-primary hover:bg-primary/10 gap-2 font-bold py-6">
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
