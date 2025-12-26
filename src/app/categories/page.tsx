"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, 
  Search, 
  BookOpen, 
  Loader2,
  ChevronLeft,
  Filter,
  Layers,
  Sparkles,
  Trophy
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Subject {
  id: number;
  name: string;
  icon?: string;
}

interface Question {
  id: number;
  subjectId: number;
}

export default function CategoriesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sRes, qRes] = await Promise.all([
          fetch("/api/subjects"),
          fetch("/api/questions")
        ]);

        const sData = await sRes.json();
        const qData = await qRes.json();

        setSubjects(Array.isArray(sData) ? sData : []);
        setAllQuestions(Array.isArray(qData) ? qData : []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getSubjectIcon = (subjectName: string) => {
    const icons: Record<string, string> = {
      "الرياضيات": "Σ",
      "الفيزياء": "🧪",
      "الأحياء": "🔬",
      "الكيمياء": "⚗️",
      "اللغة العربية": "📖",
      "اللغة الإنجليزية": "🔤",
      "التاريخ": "📜",
      "الجغرافيا": "🌍",
      "التربية الإسلامية": "🕌",
    };
    return icons[subjectName] || "📚";
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const getQuestionCount = (subjectId: number) => {
    return allQuestions.filter(q => q.subjectId === subjectId).length;
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse font-bold">جاري تحميل التصنيفات...</p>
      </div>
    );
  }

  return (
    <div className="pb-32" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => router.back()} 
          className="w-12 h-12 flex items-center justify-center rounded-2xl bg-secondary hover:bg-secondary/80 transition-all active:scale-95"
        >
          <ArrowRight size={24} className="text-primary" />
        </button>
        <h1 className="text-2xl font-black text-primary">التصنيفات</h1>
        <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-primary/10">
          <Layers size={24} className="text-primary" />
        </div>
      </div>

      <div className="space-y-6">
        {/* Search & Info */}
        <div className="relative group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
          <Input 
            placeholder="ابحث عن مادة..." 
            className="pr-12 h-14 bg-secondary/50 border-none rounded-2xl text-lg text-right focus-visible:ring-2 focus-visible:ring-primary/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Filter size={16} />
            <span className="text-sm font-bold">تم العثور على {filteredSubjects.length} مادة</span>
          </div>
          <div className="flex items-center gap-2 text-primary font-black text-sm">
            <Sparkles size={16} />
            <span>استكشف المحتوى</span>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredSubjects.map((sub, index) => {
              const qCount = getQuestionCount(sub.id);
              return (
                <motion.div
                  key={sub.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group"
                >
                  <Link href={`/select-questions?subjectId=${sub.id}`}>
                    <div className="relative h-48 rounded-[2.5rem] bg-card border border-white/5 p-6 flex flex-col items-center justify-center gap-3 overflow-hidden transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/5 active:scale-95 group">
                      {/* Decorative Background Icon */}
                      <div className="absolute -left-4 -bottom-4 opacity-5 rotate-12 group-hover:scale-125 transition-transform duration-500">
                        <span className="text-8xl">{getSubjectIcon(sub.name)}</span>
                      </div>

                      <div className="w-16 h-16 rounded-[1.75rem] bg-primary/10 flex items-center justify-center text-4xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                        <span>{getSubjectIcon(sub.name)}</span>
                      </div>
                      
                      <div className="text-center z-10">
                        <h3 className="font-black text-lg group-hover:text-primary transition-colors">{sub.name}</h3>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">
                          {qCount} سؤال متاح
                        </p>
                      </div>

                      <div className="absolute top-4 left-4">
                        <div className="w-8 h-8 rounded-xl bg-secondary/50 flex items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronLeft size={16} />
                        </div>
                      </div>

                      {qCount > 10 && (
                        <div className="absolute top-4 right-4 flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500 text-[8px] font-black border border-orange-500/20">
                          <Trophy size={8} />
                          مميز
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filteredSubjects.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center mx-auto text-muted-foreground/30">
              <Search size={40} />
            </div>
            <p className="text-muted-foreground font-bold">لا توجد نتائج مطابقة لبحثك</p>
            <button 
              onClick={() => setSearch("")}
              className="text-primary font-black underline underline-offset-4"
            >
              عرض الكل
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
