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
  Check,
  ChevronLeft,
  ArrowLeft,
  Loader2,
  BookMarked,
  Plus,
  Trash2,
  Edit2,
  Settings2,
  X,
  CheckCircle2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface MetadataItem {
  id: number;
  name: string;
  icon?: string;
  subjectId?: number;
  unitId?: number;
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
  const [isManageMode, setIsManageMode] = useState(false);
  
  // Data from DB
  const [levels, setLevels] = useState<MetadataItem[]>([]);
  const [subjects, setSubjects] = useState<MetadataItem[]>([]);
  const [terms, setTerms] = useState<MetadataItem[]>([]);
  const [units, setUnits] = useState<MetadataItem[]>([]);
  const [topics, setTopics] = useState<MetadataItem[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  // Selection state
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<number | string>("all");
  const [selectedLesson, setSelectedLesson] = useState<number | string>("all");

  // Management state
  const [editingItem, setEditingItem] = useState<{ id: number, type: string, name: string } | null>(null);
  const [isAdding, setIsAdding] = useState<{ type: string, parentId?: number } | null>(null);
  const [newName, setNewName] = useState("");

  const fetchData = async () => {
    try {
      const res = await fetch("/api/teacher/data");
      const data = await res.json();

      setLevels(data.levels || []);
      setSubjects(data.subjects || []);
      setTerms(data.terms || []);
      setUnits(data.units || []);
      setTopics(data.topics || []);
      setAllQuestions(data.questions || []);

      // Initial selections from URL
      const qLevelId = searchParams.get("levelId");
      const qTermId = searchParams.get("termId");
      const qSubjectId = searchParams.get("subjectId");

      if (qLevelId) setSelectedLevel(qLevelId);
      else if (data.levels?.length > 0) setSelectedLevel(data.levels[0].id.toString());

      if (qTermId) setSelectedTerm(qTermId);
      else if (data.terms?.length > 0) setSelectedTerm(data.terms[0].id.toString());

      if (qSubjectId) setSelectedSubject(parseInt(qSubjectId));

    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchParams]);

  // Management Handlers
  const handleAdd = async () => {
    if (!newName || !isAdding) return;
    try {
      const typeMap: Record<string, string> = {
        level: "academic-levels",
        term: "terms",
        subject: "subjects",
        unit: "units",
        topic: "topics"
      };

      const body: any = { name: newName };
      if (isAdding.type === "unit") body.subjectId = isAdding.parentId;
      if (isAdding.type === "topic") body.unitId = isAdding.parentId;

      const res = await fetch(`/api/${typeMap[isAdding.type]}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        toast.success("تمت الإضافة بنجاح");
        setNewName("");
        setIsAdding(null);
        fetchData();
      }
    } catch (e) { toast.error("فشل في الإضافة"); }
  };

  const handleEdit = async () => {
    if (!newName || !editingItem) return;
    try {
      const typeMap: Record<string, string> = {
        level: "academic-levels",
        term: "terms",
        subject: "subjects",
        unit: "units",
        topic: "topics"
      };

      const res = await fetch(`/api/${typeMap[editingItem.type]}/${editingItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName })
      });

      if (res.ok) {
        toast.success("تم التعديل بنجاح");
        setNewName("");
        setEditingItem(null);
        fetchData();
      }
    } catch (e) { toast.error("فشل في التعديل"); }
  };

  const handleDelete = async (id: number, type: string) => {
    if (!confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      const typeMap: Record<string, string> = {
        level: "academic-levels",
        term: "terms",
        subject: "subjects",
        unit: "units",
        topic: "topics"
      };

      const res = await fetch(`/api/${typeMap[type]}/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم الحذف بنجاح");
        fetchData();
      }
    } catch (e) { toast.error("فشل في الحذف"); }
  };

  // Filter units based on subject
  const availableUnits = useMemo(() => {
    if (!selectedSubject) return [];
    return units.filter(u => u.subjectId === selectedSubject);
  }, [units, selectedSubject]);

  // Filter lessons based on unit
  const availableLessons = useMemo(() => {
    if (selectedUnit === "all") {
      // Show all topics for all units of this subject
      const unitIds = availableUnits.map(u => u.id);
      return topics.filter(t => t.unitId && unitIds.includes(t.unitId));
    }
    return topics.filter(t => t.unitId === (typeof selectedUnit === 'string' ? parseInt(selectedUnit) : selectedUnit));
  }, [topics, selectedUnit, availableUnits]);

  const getSubjectIcon = (subjectName: string) => {
    const icons: Record<string, string> = {
      "الرياضيات": "Σ", "الفيزياء": "🧪", "الأحياء": "🔬", "الكيمياء": "⚗️",
      "اللغة العربية": "📖", "اللغة الإنجليزية": "🔤", "التاريخ": "📜", "الجغرافيا": "🌍",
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
        <button 
          onClick={() => setIsManageMode(!isManageMode)}
          className={cn(
            "w-12 h-12 flex items-center justify-center rounded-2xl transition-all active:scale-95",
            isManageMode ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
          )}
        >
          <Settings2 size={24} />
        </button>
      </div>

      <div className="space-y-8">
        {/* Year Selection */}
        <section className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <GraduationCap size={20} className="text-primary" />
              </div>
              <h2 className="font-black text-xl">السنة الدراسية</h2>
            </div>
            {isManageMode && (
              <Button size="sm" variant="ghost" className="h-8 rounded-lg text-primary" onClick={() => { setIsAdding({ type: "level" }); setNewName(""); }}>
                <Plus size={18} />
              </Button>
            )}
          </div>
          
          <div className="relative flex gap-2">
            <div className="relative flex-1">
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
            {isManageMode && selectedLevel && (
              <div className="flex gap-1">
                <Button size="icon" variant="secondary" className="h-14 w-14 rounded-2xl" onClick={() => { setEditingItem({ id: parseInt(selectedLevel), type: "level", name: levels.find(l => l.id === parseInt(selectedLevel))?.name || "" }); setNewName(levels.find(l => l.id === parseInt(selectedLevel))?.name || ""); }}>
                  <Edit2 size={18} />
                </Button>
                <Button size="icon" variant="destructive" className="h-14 w-14 rounded-2xl" onClick={() => handleDelete(parseInt(selectedLevel), "level")}>
                  <Trash2 size={18} />
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Semester Selection */}
        <section className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Calendar size={20} className="text-primary" />
              </div>
              <h2 className="font-black text-xl">الفصل الدراسي</h2>
            </div>
            {isManageMode && (
              <Button size="sm" variant="ghost" className="h-8 rounded-lg text-primary" onClick={() => { setIsAdding({ type: "term" }); setNewName(""); }}>
                <Plus size={18} />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 p-1.5 bg-secondary/50 rounded-2xl gap-2">
            {terms.map(term => (
              <div key={term.id} className="relative group">
                <button 
                  onClick={() => setSelectedTerm(term.id.toString())}
                  className={cn(
                    "w-full h-12 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                    selectedTerm === term.id.toString() 
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                      : "text-muted-foreground hover:bg-secondary/80"
                  )}
                >
                  {term.name}
                </button>
                {isManageMode && (
                  <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1 bg-white rounded-full shadow-md text-primary" onClick={() => { setEditingItem({ id: term.id, type: "term", name: term.name }); setNewName(term.name); }}>
                      <Edit2 size={12} />
                    </button>
                    <button className="p-1 bg-white rounded-full shadow-md text-red-500" onClick={() => handleDelete(term.id, "term")}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Subject Selection */}
        <section className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <BookOpen size={20} className="text-primary" />
              </div>
              <h2 className="font-black text-xl">المادة</h2>
            </div>
            {isManageMode && (
              <Button size="sm" variant="ghost" className="h-8 rounded-lg text-primary" onClick={() => { setIsAdding({ type: "subject" }); setNewName(""); }}>
                <Plus size={18} />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {subjects.map((sub) => (
              <div key={sub.id} className="relative group">
                <button
                  onClick={() => setSelectedSubject(sub.id)}
                  className={cn(
                    "w-full aspect-square rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center gap-2 relative overflow-hidden",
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
                    "text-xs md:text-sm font-black transition-colors px-2 text-center",
                    selectedSubject === sub.id ? "text-primary" : "text-muted-foreground"
                  )}>{sub.name}</span>
                </button>
                {isManageMode && (
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                    <button className="p-1.5 bg-white rounded-lg shadow-md text-primary" onClick={(e) => { e.stopPropagation(); setEditingItem({ id: sub.id, type: "subject", name: sub.name }); setNewName(sub.name); }}>
                      <Edit2 size={12} />
                    </button>
                    <button className="p-1.5 bg-white rounded-lg shadow-md text-red-500" onClick={(e) => { e.stopPropagation(); handleDelete(sub.id, "subject"); }}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Unit Selection */}
        <AnimatePresence>
          {selectedSubject && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Layers size={20} className="text-primary" />
                  </div>
                  <h2 className="font-black text-xl">الوحدة</h2>
                </div>
                {isManageMode && (
                  <Button size="sm" variant="ghost" className="h-8 rounded-lg text-primary" onClick={() => { setIsAdding({ type: "unit", parentId: selectedSubject }); setNewName(""); }}>
                    <Plus size={18} />
                  </Button>
                )}
              </div>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <select 
                    value={selectedUnit}
                    onChange={(e) => setSelectedUnit(e.target.value)}
                    className="w-full h-14 bg-secondary/50 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-bold text-foreground/80 focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                  >
                    <option value="all">كل الوحدات</option>
                    {availableUnits.map((unit) => (
                      <option key={unit.id} value={unit.id}>{unit.name}</option>
                    ))}
                  </select>
                  <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={20} />
                </div>
                {isManageMode && selectedUnit !== "all" && (
                  <div className="flex gap-1">
                    <Button size="icon" variant="secondary" className="h-14 w-14 rounded-2xl" onClick={() => { const unit = availableUnits.find(u => u.id === parseInt(selectedUnit as string)); setEditingItem({ id: unit!.id, type: "unit", name: unit!.name }); setNewName(unit!.name); }}>
                      <Edit2 size={18} />
                    </Button>
                    <Button size="icon" variant="destructive" className="h-14 w-14 rounded-2xl" onClick={() => handleDelete(parseInt(selectedUnit as string), "unit")}>
                      <Trash2 size={18} />
                    </Button>
                  </div>
                )}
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
                {isManageMode && selectedUnit !== "all" && (
                  <Button size="sm" variant="ghost" className="h-8 rounded-lg text-primary" onClick={() => { setIsAdding({ type: "topic", parentId: parseInt(selectedUnit as string) }); setNewName(""); }}>
                    <Plus size={18} />
                  </Button>
                )}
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
              
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <select 
                    value={selectedLesson}
                    onChange={(e) => setSelectedLesson(e.target.value)}
                    className="w-full h-14 bg-secondary/50 border-none rounded-2xl pr-4 pl-10 appearance-none text-right font-bold text-foreground/80 focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                  >
                    <option value="all">كل الدروس</option>
                    {availableLessons.filter(t => t.name.toLowerCase().includes(search.toLowerCase())).map((topic) => (
                      <option key={topic.id} value={topic.id}>{topic.name}</option>
                    ))}
                  </select>
                  <ChevronLeft className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={20} />
                </div>
                {isManageMode && selectedLesson !== "all" && (
                  <div className="flex gap-1">
                    <Button size="icon" variant="secondary" className="h-14 w-14 rounded-2xl" onClick={() => { const lesson = topics.find(t => t.id === parseInt(selectedLesson as string)); setEditingItem({ id: lesson!.id, type: "topic", name: lesson!.name }); setNewName(lesson!.name); }}>
                      <Edit2 size={18} />
                    </Button>
                    <Button size="icon" variant="destructive" className="h-14 w-14 rounded-2xl" onClick={() => handleDelete(parseInt(selectedLesson as string), "topic")}>
                      <Trash2 size={18} />
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {availableLessons.slice(0, 8).map((topic) => (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedLesson(topic.id)}
                    className={cn(
                      "px-4 py-2 rounded-full text-xs font-bold transition-all border",
                      selectedLesson.toString() === topic.id.toString() 
                        ? "bg-primary text-primary-foreground border-primary shadow-md" 
                        : "bg-secondary/50 text-muted-foreground border-transparent hover:border-primary/30"
                    )}
                  >
                    {topic.name}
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
              unit: selectedUnit === "all" ? "" : availableUnits.find(u => u.id === parseInt(selectedUnit as string))?.name || "",
              topic: selectedLesson === "all" ? "" : topics.find(t => t.id === parseInt(selectedLesson as string))?.name || "",
            });
            router.push(`/multiplayer?${params.toString()}`);
          }}
        >
          <span>بدء التحدي</span>
          <ArrowLeft size={24} className="group-hover:-translate-x-2 transition-transform duration-300" />
        </Button>
      </div>

      {/* Management Dialogs */}
      <AnimatePresence>
        {(isAdding || editingItem) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-card w-full max-w-md rounded-[2.5rem] border border-white/10 p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black">
                  {editingItem ? "تعديل" : "إضافة جديد"}
                </h3>
                <button onClick={() => { setIsAdding(null); setEditingItem(null); }} className="w-10 h-10 flex items-center justify-center rounded-xl bg-secondary">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground pr-2">الاسم</label>
                <Input 
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="أدخل الاسم هنا..."
                  className="h-14 bg-secondary/50 border-none rounded-2xl text-lg text-right"
                  onKeyDown={(e) => e.key === "Enter" && (editingItem ? handleEdit() : handleAdd())}
                />
              </div>

              <Button 
                onClick={editingItem ? handleEdit : handleAdd}
                className="w-full h-14 rounded-2xl bg-primary text-lg font-black"
              >
                <CheckCircle2 className="ml-2" />
                حفظ
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
