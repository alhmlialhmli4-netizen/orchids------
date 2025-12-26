"use client";

import { useState } from "react";
import { ChevronRight, MoreVertical, XCircle, CheckCircle2, Lightbulb, RotateCcw, Home, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function ReviewPage() {
  const [activeTab, setActiveTab] = useState("all");

  const tabs = [
    { id: "all", name: "الكل" },
    { id: "العلوم", name: "العلوم" },
    { id: "الرياضيات", name: "الرياضيات" },
    { id: "الجغرافيا", name: "الجغرافيا" },
  ];

  const errors = [
    {
      id: 1,
      subject: "العلوم",
      subjectColor: "bg-purple-500/10 text-purple-500",
      question: "ما هو الرمز الكيميائي للذهب؟",
      yourAnswer: "Ag",
      correctAnswer: "Au",
      explanation: "الشرح: الرمز 'Au' مشتق من الكلمة اللاتينية 'Aurum' التي تعني الفجر الساطع. بينما 'Ag' ترمز للفضة (Argentum).",
      image: null
    },
    {
      id: 2,
      subject: "الرياضيات",
      subjectColor: "bg-blue-500/10 text-blue-500",
      question: "أوجد قيمة س: 2س + 5 = 15",
      yourAnswer: "10",
      correctAnswer: "5",
      explanation: "اطرح 5 من الطرفين (2س = 10)، ثم اقسم على 2 لتحصل على قيمة س.",
      image: null
    },
    {
      id: 3,
      subject: "الجغرافيا",
      subjectColor: "bg-orange-500/10 text-orange-500",
      question: "أي دولة تمتلك أكبر عدد من البحيرات الطبيعية؟",
      yourAnswer: "فنلندا",
      correctAnswer: "كندا",
      explanation: "كندا تمتلك حوالي 879,000 بحيرة، وهي أكثر من أي دولة أخرى في العالم.",
      image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop"
    }
  ];

  const filteredErrors = errors.filter(error => activeTab === "all" || error.subject === activeTab);

  return (
    <div className="space-y-8 py-4 pb-32">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
          <ChevronRight size={24} />
        </Link>
          <h1 className="text-xl font-bold">مراجعة الأخطاء</h1>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <MoreVertical size={20} />
        </button>
      </div>

      {/* Hero */}
      <div className="text-center space-y-2">
        <h2 className="text-5xl font-black text-white">{filteredErrors.length} أخطاء</h2>
        <p className="text-muted-foreground font-bold">واصل التعلم، أنت قادر على ذلك!</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar rtl:flex-row-reverse">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all",
              activeTab === tab.id ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
            )}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Error Cards */}
      <div className="space-y-6">
        {filteredErrors.map((error) => (
          <div key={error.id} className="bg-card border border-white/5 rounded-[2.5rem] p-6 space-y-6">
            <div className="flex items-center justify-between">
              <Bookmark size={20} className="text-muted-foreground" />
              <Badge variant="secondary" className={cn("px-4 py-1.5 rounded-xl font-bold border-none", error.subjectColor)}>
                {error.subject}
              </Badge>
            </div>

            <h3 className="text-xl font-black text-center leading-tight">
              {error.question}
            </h3>

            {error.image && (
              <div className="relative aspect-[16/8] rounded-3xl overflow-hidden border border-white/10">
                <img src={error.image} className="w-full h-full object-cover" alt="Question" />
                <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-white" />
                  خريطة العالم
                </div>
              </div>
            )}

            <div className="grid gap-3">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-red-500/5 border border-red-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white">
                    <XCircle size={18} />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-red-500">إجابتك</p>
                    <p className="text-lg font-black text-red-500">{error.yourAnswer}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-primary">الإجابة الصحيحة</p>
                    <p className="text-lg font-black text-primary">{error.correctAnswer}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-4 bg-secondary/30 rounded-2xl">
              <Lightbulb size={24} className="text-orange-500 shrink-0" />
              <p className="text-xs font-bold leading-relaxed text-muted-foreground/80">
                {error.explanation}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="pt-8 space-y-4">
        <Button className="w-full h-16 rounded-[2rem] bg-primary text-xl font-black shadow-2xl shadow-primary/20 gap-3">
          <RotateCcw size={24} />
          إعادة المحاولة
        </Button>
        <Link href="/" className="block text-center py-2 text-muted-foreground font-bold hover:text-white transition-colors">
          العودة للقائمة الرئيسية
        </Link>
      </div>
    </div>
  );
}
