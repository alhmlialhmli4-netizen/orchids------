"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, 
  Search, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Layers, 
  FileText,
  Check,
  ChevronLeft,
  ArrowLeft,
  Loader2,
  BookMarked
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface AcademicLevel {
  id: number;
  name: string;
}

interface Subject {
  id: number;
  name: string;
  icon?: string;
}

interface Term {
  id: number;
  name: string;
}

interface Question {
  id: number;
  topic: string;
  unit: string;
  subjectId: number;
  levelId: number;
  termId: number;
}

function SelectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // Data from DB
  const [levels, setLevels] = useState<AcademicLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  // Selection state
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string>("all");
  const [selectedLesson, setSelectedLesson] = useState<string>("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lRes, sRes, tRes, qRes] = await Promise.all([
          fetch("/api/academic-levels"),
          fetch("/api/subjects"),
          fetch("/api/terms"),
          fetch("/api/questions")
        ]);

          const [lData, sData, tData, qData] = await Promise.all([
            lRes.json(),
            sRes.json(),
            tRes.json(),
            qRes.json()
          ]);
  
          setLevels(Array.isArray(lData) ? lData : []);
          setSubjects(Array.isArray(sData) ? sData : []);
          setTerms(Array.isArray(tData) ? tData : []);
          setAllQuestions(Array.isArray(qData) ? qData : []);

        // Initial selections from URL or defaults
        const qLevelId = searchParams.get("levelId");
        const qTermId = searchParams.get("termId");
        const qSubjectId = searchParams.get("subjectId");
        const qUnit = searchParams.get("unit");
        const qTopic = searchParams.get("topic");

        if (qLevelId) setSelectedLevel(qLevelId);
        else if (lData.length > 0) setSelectedLevel(lData[0].id.toString());

        if (qTermId) setSelectedTerm(qTermId);
        else if (tData.length > 0) setSelectedTerm(tData[0].id.toString());

        if (qSubjectId) setSelectedSubject(parseInt(qSubjectId));
        if (qUnit) setSelectedUnit(qUnit);
        if (qTopic) setSelectedLesson(qTopic);

      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]);

  // Filter subjects based on selected level and term
  const availableSubjects = useMemo(() => {
    if (!selectedLevel || !selectedTerm) return [];
    const levelId = parseInt(selectedLevel);
    const termId = parseInt(selectedTerm);
    
    // Find subject IDs that have questions for this level and term
    const subjectIds = new Set(
      allQuestions
        .filter(q => q.levelId === levelId && q.termId === termId)
        .map(q => q.subjectId)
    );
    
    return subjects.filter(s => subjectIds.has(s.id));
  }, [allQuestions, subjects, selectedLevel, selectedTerm]);

  // Reset dependent selections when parent changes
  useEffect(() => {
    setSelectedSubject(null);
    setSelectedUnit("all");
    setSelectedLesson("all");
  }, [selectedLevel, selectedTerm]);

  useEffect(() => {
    setSelectedUnit("all");
    setSelectedLesson("all");
  }, [selectedSubject]);

  useEffect(() => {
    setSelectedLesson("all");
  }, [selectedUnit]);

  // Filter units based on subject
  const availableUnits = useMemo(() => {
    if (!selectedSubject) return [];
    return Array.from(new Set(
      allQuestions
        .filter(q => 
          q.subjectId === selectedSubject &&
          q.levelId === parseInt(selectedLevel) &&
          q.termId === parseInt(selectedTerm)
        )
        .map(q => q.unit || "الوحدة الأولى")
    ));
  }, [allQuestions, selectedSubject, selectedLevel, selectedTerm]);

  // Filter lessons based on unit
  const availableLessons = useMemo(() => {
    if (!selectedSubject) return [];
    return Array.from(new Set(
      allQuestions
        .filter(q => 
          q.subjectId === selectedSubject &&
          q.levelId === parseInt(selectedLevel) &&
          q.termId === parseInt(selectedTerm) &&
          (selectedUnit === "all" || q.unit === selectedUnit)
        )
        .map(q => q.topic)
    )).filter(topic => topic.toLowerCase().includes(search.toLowerCase()));
  }, [allQuestions, selectedSubject, selectedLevel, selectedTerm, selectedUnit, search]);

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

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse font-bold">جاري تحميل البيانات...</p>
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
        <h1 className="text-2xl font-black text-primary">اختيار الأسئلة</h1>
        <div className="w-12" />
      </div>

      <div className="space-y-8">
        {/* Year Selection */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <GraduationCap size={20} className="text-primary" />
            </div>
            <h2 className="font-black text-xl">السنة الدراسية</h2>
          </div>
          <div className="relative">
            <select 
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full h-14 bg-secondary/50 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-bold text-foreground/80 focus:ring-2 focus:ring-primary/30 outline-none transition-all"
            >
              <option value="">اختر السنة الدراسية</option>
              {levels.map(level => (
                <option key={level.id} value={level.id}>{level.name}</option>
              ))}
            </select>
            <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={20} />
          </div>
        </section>

        {/* Semester Selection */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Calendar size={20} className="text-primary" />
            </div>
            <h2 className="font-black text-xl">الفصل الدراسي</h2>
          </div>
          <div className="grid grid-cols-2 p-1.5 bg-secondary/50 rounded-2xl gap-2">
            {terms.map(term => (
              <button 
                key={term.id}
                onClick={() => setSelectedTerm(term.id.toString())}
                className={cn(
                  "h-12 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                  selectedTerm === term.id.toString() 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                    : "text-muted-foreground hover:bg-secondary/80"
                )}
              >
                {term.name}
              </button>
            ))}
          </div>
        </section>

        {/* Subject Selection */}
        <AnimatePresence mode="wait">
          {availableSubjects.length > 0 ? (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen size={20} className="text-primary" />
                </div>
                <h2 className="font-black text-xl">المادة</h2>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {availableSubjects.map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubject(sub.id)}
                    className={cn(
                      "aspect-square rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center gap-2 relative group overflow-hidden",
                      selectedSubject === sub.id 
                        ? "bg-primary/10 border-primary shadow-[0_0_20px_rgba(var(--primary),0.2)]" 
                        : "bg-secondary/30 border-transparent hover:border-primary/30"
                    )}
                  >
                    {selectedSubject === sub.id && (
                      <motion.div 
                        layoutId="activeSubject"
                        className="absolute top-3 right-3 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Check size={14} strokeWidth={4} className="text-primary-foreground" />
                      </motion.div>
                    )}
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center text-3xl bg-background/50 backdrop-blur-sm transition-transform duration-300",
                      selectedSubject === sub.id ? "scale-110 rotate-3" : "group-hover:scale-105"
                    )}>
                      <span>{getSubjectIcon(sub.name)}</span>
                    </div>
                    <span className={cn(
                      "text-sm font-black transition-colors px-2 text-center",
                      selectedSubject === sub.id ? "text-primary" : "text-muted-foreground"
                    )}>{sub.name}</span>
                  </button>
                ))}
              </div>
            </motion.section>
          ) : (
            selectedLevel && selectedTerm && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-8 text-center bg-secondary/30 rounded-3xl border border-dashed border-muted-foreground/30"
              >
                <p className="text-muted-foreground font-bold">لا توجد مواد متاحة لهذا الفصل والسنة</p>
              </motion.div>
            )
          )}
        </AnimatePresence>

        {/* Unit Selection */}
        <AnimatePresence>
          {selectedSubject && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 overflow-hidden"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Layers size={20} className="text-primary" />
                </div>
                <h2 className="font-black text-xl">الوحدة</h2>
              </div>
              <div className="relative">
                <select 
                  value={selectedUnit}
                  onChange={(e) => setSelectedUnit(e.target.value)}
                  className="w-full h-14 bg-secondary/50 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-bold text-foreground/80 focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                >
                  <option value="all">كل الوحدات</option>
                  {availableUnits.map((unit, idx) => (
                    <option key={idx} value={unit}>{unit}</option>
                  ))}
                </select>
                <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={20} />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Lesson Selection */}
        <AnimatePresence>
          {selectedSubject && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 pt-4 border-t border-secondary overflow-hidden"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BookMarked size={20} className="text-primary" />
                  </div>
                  <h2 className="font-black text-xl">الدرس</h2>
                </div>
              </div>

              {/* Search in lessons */}
              <div className="relative group">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                <Input 
                  placeholder="ابحث عن درس..." 
                  className="pr-12 h-12 bg-secondary/50 border-none rounded-2xl text-md text-right focus-visible:ring-2 focus-visible:ring-primary/50"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              
              <div className="relative">
                <select 
                  value={selectedLesson}
                  onChange={(e) => setSelectedLesson(e.target.value)}
                  className="w-full h-14 bg-secondary/50 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-bold text-foreground/80 focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                >
                  <option value="all">كل الدروس</option>
                  {availableLessons.map((topic, idx) => (
                    <option key={idx} value={topic}>{topic}</option>
                  ))}
                </select>
                <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={20} />
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {availableLessons.slice(0, 8).map((topic, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedLesson(topic)}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold transition-all border",
                      selectedLesson === topic 
                        ? "bg-primary text-primary-foreground border-primary shadow-md" 
                        : "bg-secondary/50 text-muted-foreground border-transparent hover:border-primary/30"
                    )}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Start Button */}
        <Button 
          disabled={!selectedLevel || !selectedTerm || !selectedSubject}
          className="w-full h-18 rounded-[2rem] bg-primary hover:bg-primary/90 text-primary-foreground text-xl font-black flex items-center justify-center gap-4 group shadow-xl shadow-primary/20 active:scale-95 transition-all mt-8"
          onClick={() => {
            const params = new URLSearchParams({
              levelId: selectedLevel,
              termId: selectedTerm,
              subjectId: selectedSubject?.toString() || "",
              unit: selectedUnit === "all" ? "" : selectedUnit,
              topic: selectedLesson === "all" ? "" : selectedLesson,
            });
            router.push(`/multiplayer?${params.toString()}`);
          }}
        >
          <span>بدء التحدي</span>
          <ArrowLeft size={24} className="group-hover:-translate-x-2 transition-transform duration-300" />
        </Button>
      </div>
    </div>
  );
}

export default function SelectQuestions() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse font-bold">جاري تحميل البيانات...</p>
      </div>
    }>
      <SelectionContent />
    </Suspense>
  );
}
