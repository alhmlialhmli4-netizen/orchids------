"use client";

import { useState } from "react";
import { ChevronRight, Download, Plus, ListFilter, Trash2, Edit2, CheckCircle2, Circle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function TeacherMode() {
  const [questionType, setQuestionType] = useState<"mcq" | "tf">("mcq");
  const [selectedCorrect, setSelectedCorrect] = useState<number | null>(null);

  const savedQuestions = [
    {
      id: 1,
      text: "ما هي عاصمة المملكة العربية السعود...",
      subject: "جغرافيا",
      type: "اختيار من متعدد",
      status: "error"
    },
    {
      id: 2,
      text: "مجموع زوايا المثلث يساوي 180 در...",
      subject: "رياضيات",
      type: "صح أو خطأ",
      status: "success"
    },
    {
      id: 3,
      text: "عنصر كيميائي رمزه O هو الأكسجين.",
      subject: "علوم",
      type: "صح أو خطأ",
      status: "error"
    }
  ];

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl font-bold">نمط المعلم</h1>
        <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 gap-2">
          <Download size={18} />
          تصدير JSON
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
            <ListFilter size={12} />
            تصنيف السؤال
          </label>
          <Select>
            <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
              <SelectValue placeholder="المرحلة الثانوية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">المرحلة الثانوية</SelectItem>
              <SelectItem value="mid">المرحلة المتوسطة</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="mt-6">
          <Select>
            <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
              <SelectValue placeholder="الفصل الأول" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="term1">الفصل الأول</SelectItem>
              <SelectItem value="term2">الفصل الثاني</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select>
          <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
            <SelectValue placeholder="الرياضيات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="math">الرياضيات</SelectItem>
            <SelectItem value="science">العلوم</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
            <SelectValue placeholder="مقدمة في الجبر" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="algebra">مقدمة في الجبر</SelectItem>
            <SelectItem value="geometry">الهندسة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Create Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Plus size={18} />
          <span className="font-bold">إنشاء سؤال جديد</span>
        </div>

        <div className="bg-secondary/50 rounded-2xl p-1 flex">
          <button
            onClick={() => setQuestionType("mcq")}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2",
              questionType === "mcq" ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
            )}
          >
            <div className="w-4 h-4 border-2 border-current rounded-sm" />
            اختيار من متعدد
          </button>
          <button
            onClick={() => setQuestionType("tf")}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2",
              questionType === "tf" ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
            )}
          >
            <CheckCircle2 size={18} />
            صح أو خطأ
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold">نص السؤال</label>
          <Textarea 
            placeholder="اكتب نص السؤال هنا..." 
            className="min-h-[120px] bg-secondary border-none rounded-2xl p-4 resize-none focus-visible:ring-1 focus-visible:ring-primary/50"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold">خيارات الإجابة</label>
            <span className="text-[10px] text-muted-foreground">(اختر الإجابة الصحيحة)</span>
          </div>
          
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i}
              onClick={() => setSelectedCorrect(i)}
              className={cn(
                "flex items-center justify-between p-4 rounded-xl bg-secondary border transition-all cursor-pointer",
                selectedCorrect === i ? "border-primary/50 ring-1 ring-primary/50" : "border-transparent"
              )}
            >
              <span className="text-sm text-muted-foreground">الخيار {i === 1 ? 'الأول' : i === 2 ? 'الثاني' : i === 3 ? 'الثالث' : 'الرابع'}</span>
              {selectedCorrect === i ? (
                <CheckCircle2 className="text-primary" size={20} />
              ) : (
                <Circle className="text-muted-foreground/30" size={20} />
              )}
            </div>
          ))}
        </div>

        <Button className="w-full h-14 rounded-2xl bg-primary text-lg font-bold shadow-lg shadow-primary/20 gap-2">
          <Plus size={24} />
          إضافة السؤال
        </Button>
      </div>

      {/* Saved Questions List */}
      <div className="space-y-4 pt-4 border-t border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-secondary p-1 rounded">
              <ListFilter size={16} />
            </div>
            <h3 className="font-bold">الأسئلة المحفوظة</h3>
          </div>
          <span className="text-xs text-muted-foreground">24 سؤال</span>
        </div>

        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input placeholder="بحث في الأسئلة..." className="pr-12 bg-secondary border-none h-12 rounded-xl" />
        </div>

        <div className="space-y-3">
          {savedQuestions.map((q) => (
            <div key={q.id} className="bg-card border border-white/5 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button className="text-muted-foreground hover:text-white transition-colors">
                    <Trash2 size={18} />
                  </button>
                  <button className="text-muted-foreground hover:text-white transition-colors">
                    <Edit2 size={18} />
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-1 px-4">
                   <p className="text-sm font-medium line-clamp-1">{q.text}</p>
                </div>
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  q.status === 'error' ? "bg-red-500/10 text-red-500" : "bg-primary/10 text-primary"
                )}>
                  {q.id === 1 ? '؟' : <CheckCircle2 size={20} />}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <span className="px-3 py-1 rounded-lg bg-secondary text-[10px] font-bold text-muted-foreground">{q.subject}</span>
                <span className="px-3 py-1 rounded-lg bg-secondary text-[10px] font-bold text-muted-foreground">{q.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
