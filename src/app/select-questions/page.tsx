"use client";

import { useState } from "react";
import { ChevronRight, Search, GraduationCap, Calendar, BookOpen, FolderOpen, FileText, ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function SelectQuestionsPage() {
  const [semester, setSemester] = useState("term1");
  const [selectedSubject, setSelectedSubject] = useState("math");

  const subjects = [
    { id: "math", name: "الرياضيات", icon: "Σ", color: "text-red-500", bg: "bg-red-500/10" },
    { id: "physics", name: "الفيزياء", icon: "⚗️", color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "biology", name: "الأحياء", icon: "🔬", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  ];

  return (
    <div className="space-y-8 py-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl font-bold">اختيار الأسئلة</h1>
        <div className="w-10 h-10" />
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
        <Input 
          placeholder="ابحث عن درس..." 
          className="pr-12 h-14 bg-secondary border-none rounded-2xl focus-visible:ring-1 focus-visible:ring-primary/50"
        />
      </div>

      {/* Grade Level */}
      <div className="space-y-3">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">السنة الدراسية</span>
          <GraduationCap size={18} className="text-primary" />
        </div>
        <Select>
          <SelectTrigger className="h-16 bg-secondary border-none rounded-2xl text-lg font-medium px-6">
            <SelectValue placeholder="اختر السنة الدراسية" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">الصف الأول الثانوي</SelectItem>
            <SelectItem value="2">الصف الثاني الثانوي</SelectItem>
            <SelectItem value="3">الصف الثالث الثانوي</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Semester */}
      <div className="space-y-3">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">الفصل الدراسي</span>
          <Calendar size={18} className="text-primary" />
        </div>
        <div className="bg-secondary/50 rounded-2xl p-1.5 flex gap-2">
          <button
            onClick={() => setSemester("term1")}
            className={cn(
              "flex-1 py-4 rounded-xl text-lg font-bold transition-all",
              semester === "term1" ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
            )}
          >
            الترم الأول
          </button>
          <button
            onClick={() => setSemester("term2")}
            className={cn(
              "flex-1 py-4 rounded-xl text-lg font-bold transition-all",
              semester === "term2" ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
            )}
          >
            الترم الثاني
          </button>
        </div>
      </div>

      {/* Subject */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox id="all-subjects" className="rounded-md" />
            <label htmlFor="all-subjects" className="text-xs text-muted-foreground font-bold">كل المواد</label>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="font-bold text-foreground">المادة</span>
            <BookOpen size={18} className="text-primary" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {subjects.map((sub) => (
            <button
              key={sub.id}
              onClick={() => setSelectedSubject(sub.id)}
              className={cn(
                "relative flex flex-col items-center gap-4 p-6 rounded-3xl border-2 transition-all aspect-square justify-center",
                selectedSubject === sub.id ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10" : "border-transparent bg-secondary/50"
              )}
            >
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black", sub.bg, sub.color)}>
                {sub.icon}
              </div>
              <span className="text-sm font-bold">{sub.name}</span>
              {selectedSubject === sub.id && (
                <div className="absolute top-3 right-3 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check size={12} className="text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Unit */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox id="all-units" defaultChecked className="rounded-md" />
            <label htmlFor="all-units" className="text-xs text-muted-foreground font-bold">كل الوحدات</label>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="font-bold text-foreground">الوحدة</span>
            <FolderOpen size={18} className="text-primary" />
          </div>
        </div>
        <Select defaultValue="all">
          <SelectTrigger className="h-16 bg-secondary border-none rounded-2xl text-lg font-medium px-6">
            <SelectValue placeholder="تم تحديد كل الوحدات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">تم تحديد كل الوحدات</SelectItem>
            <SelectItem value="u1">الوحدة الأولى: الجبر</SelectItem>
            <SelectItem value="u2">الوحدة الثانية: الهندسة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lesson */}
      <div className="space-y-3">
        <div className="flex items-center justify-end gap-2 text-muted-foreground">
          <span className="font-bold text-foreground">الدرس</span>
          <FileText size={18} className="text-primary" />
        </div>
        <Select>
          <SelectTrigger className="h-16 bg-secondary border-none rounded-2xl text-lg font-medium px-6">
            <SelectValue placeholder="اختر الدرس" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="l1">الدرس الأول: مقدمة</SelectItem>
            <SelectItem value="l2">الدرس الثاني: العمليات</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Start Button */}
      <Link href="/quiz">
        <Button className="w-full h-16 rounded-3xl bg-primary text-xl font-black shadow-2xl shadow-primary/20 gap-3 mt-4">
          <ArrowLeft size={24} />
          بدء التحدي
        </Button>
      </Link>
    </div>
  );
}
