"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  Search, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Folder, 
  FileText,
  Check,
  ChevronLeft,
  ArrowLeft
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SelectQuestions() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState<"first" | "second">("first");
  const [selectedSubject, setSelectedSubject] = useState("math");
  const [allUnits, setAllUnits] = useState(true);

  const subjects = [
    { id: "math", name: "الرياضيات", icon: "Σ", color: "from-red-500/20 to-red-600/20", borderColor: "border-red-500/50" },
    { id: "physics", name: "الفيزياء", icon: "🧪", color: "from-orange-500/20 to-orange-600/20", borderColor: "border-orange-500/50" },
    { id: "biology", name: "الأحياء", icon: "🔬", color: "from-purple-500/20 to-purple-600/20", borderColor: "border-purple-500/50" },
  ];

  return (
    <div className="min-h-screen bg-[#0f0505] text-white p-6 pb-32 font-sans" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors">
          <ArrowRight size={24} />
        </button>
        <h1 className="text-xl font-bold">اختيار الأسئلة</h1>
        <div className="w-10" />
      </div>

      <div className="space-y-8">
        {/* Search */}
        <div className="relative group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-red-500 transition-colors" size={20} />
          <Input 
            placeholder="ابحث عن درس..." 
            className="pr-12 h-14 bg-white/5 border-none rounded-2xl text-lg text-right placeholder:text-white/20 focus-visible:ring-1 focus-visible:ring-red-500/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Year Selection */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <GraduationCap size={20} className="text-red-500" />
            <h2 className="font-bold text-lg">السنة الدراسية</h2>
          </div>
          <div className="relative">
            <select className="w-full h-14 bg-white/5 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-medium text-white/70">
              <option>اختر السنة الدراسية</option>
              <option>الصف الأول الثانوي</option>
              <option>الصف الثاني الثانوي</option>
              <option>الصف الثالث الثانوي</option>
            </select>
            <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" size={20} />
          </div>
        </section>

        {/* Semester Toggle */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={20} className="text-red-500" />
            <h2 className="font-bold text-lg">الفصل الدراسي</h2>
          </div>
          <div className="grid grid-cols-2 p-1 bg-white/5 rounded-2xl gap-1">
            <button 
              onClick={() => setSemester("first")}
              className={cn(
                "h-12 rounded-xl font-bold transition-all",
                semester === "first" ? "bg-red-600 text-white shadow-lg" : "text-white/40 hover:text-white/60"
              )}
            >
              الترم الأول
            </button>
            <button 
              onClick={() => setSemester("second")}
              className={cn(
                "h-12 rounded-xl font-bold transition-all",
                semester === "second" ? "bg-red-600 text-white shadow-lg" : "text-white/40 hover:text-white/60"
              )}
            >
              الترم الثاني
            </button>
          </div>
        </section>

        {/* Subject Selection */}
        <section className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BookOpen size={20} className="text-red-500" />
              <h2 className="font-bold text-lg">المادة</h2>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs text-white/40 font-bold">كل المواد</span>
              <div className="w-5 h-5 rounded border border-white/20 flex items-center justify-center">
                {/* Checkbox mock */}
              </div>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {subjects.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubject(sub.id)}
                className={cn(
                  "aspect-square rounded-[2rem] border transition-all flex flex-col items-center justify-center gap-2 relative group",
                  selectedSubject === sub.id 
                    ? "bg-red-600/10 border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.2)]" 
                    : "bg-white/5 border-white/5 hover:border-white/10"
                )}
              >
                {selectedSubject === sub.id && (
                  <div className="absolute top-3 right-3 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center">
                    <Check size={12} strokeWidth={4} />
                  </div>
                )}
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-white/5",
                  selectedSubject === sub.id && "text-red-500"
                )}>
                  <span className="opacity-80">{sub.icon}</span>
                </div>
                <span className={cn(
                  "text-sm font-bold",
                  selectedSubject === sub.id ? "text-white" : "text-white/40"
                )}>{sub.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Unit Selection */}
        <section className="space-y-3 border-t border-white/5 pt-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Folder size={20} className="text-red-500" />
              <h2 className="font-bold text-lg">الوحدة</h2>
            </div>
            <button 
              onClick={() => setAllUnits(!allUnits)}
              className="flex items-center gap-2"
            >
              <span className="text-xs text-white/40 font-bold">كل الوحدات</span>
              <div className={cn(
                "w-5 h-5 rounded border flex items-center justify-center transition-colors",
                allUnits ? "bg-red-600 border-red-600" : "border-white/20"
              )}>
                {allUnits && <Check size={12} strokeWidth={4} />}
              </div>
            </button>
          </div>
          <div className="relative">
            <select className="w-full h-14 bg-white/5 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-medium text-white/40">
              <option>تم تحديد كل الوحدات</option>
            </select>
            <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" size={20} />
          </div>
        </section>

        {/* Lesson Selection */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <FileText size={20} className="text-red-500" />
            <h2 className="font-bold text-lg">الدرس</h2>
          </div>
          <div className="relative">
            <select className="w-full h-14 bg-white/5 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-medium text-white/40">
              <option>اختر الدرس</option>
            </select>
            <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" size={20} />
          </div>
        </section>

        {/* Start Button */}
        <Button 
          className="w-full h-16 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xl font-bold flex items-center justify-center gap-4 group"
          onClick={() => {
            const params = new URLSearchParams({
              subject: selectedSubject,
              term: semester,
              // Add other filters as needed
            });
            router.push(`/multiplayer?${params.toString()}`);
          }}
        >
          <span>بدء التحدي</span>
          <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
}
