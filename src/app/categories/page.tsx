"use client";

import { useState, useEffect, useMemo } from "react";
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
  Trophy,
  Settings2,
  Plus,
  Trash2,
  Edit2,
  X,
  CheckCircle2,
  BookMarked
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

interface MetadataItem {
  id: number;
  name: string;
  icon?: string;
  subjectId?: number;
  unitId?: number;
  isSystem?: boolean;
}

interface Question {
  id: number;
  subjectId: number;
}

export default function CategoriesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isManageMode, setIsManageMode] = useState(false);
  
  // Data
  const [subjects, setSubjects] = useState<MetadataItem[]>([]);
  const [units, setUnits] = useState<MetadataItem[]>([]);
  const [topics, setTopics] = useState<MetadataItem[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  // Management State
  const [editingItem, setEditingItem] = useState<{ id: number, type: string, name: string, icon?: string } | null>(null);
  const [isAdding, setIsAdding] = useState<{ type: string, parentId?: number } | null>(null);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("📚");

  const fetchData = async () => {
    try {
      const res = await fetch("/api/teacher/data");
      const data = await res.json();

      setSubjects(data.subjects || []);
      setUnits(data.units || []);
      setTopics(data.topics || []);
      setAllQuestions(data.questions || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      toast.error("فشل في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Management Handlers
  const handleAdd = async () => {
    if (!newName || !isAdding) return;
    try {
      const typeMap: Record<string, string> = {
        subject: "subjects",
        unit: "units",
        topic: "topics"
      };

      const body: any = { name: newName };
      if (isAdding.type === "subject") body.icon = newIcon;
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
        subject: "subjects",
        unit: "units",
        topic: "topics"
      };

      const body: any = { name: newName };
      if (editingItem.type === "subject") body.icon = newIcon;

      const res = await fetch(`/api/${typeMap[editingItem.type]}/${editingItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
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

  const getSubjectIcon = (subjectName: string, icon?: string) => {
    if (icon) return icon;
    const icons: Record<string, string> = {
      "الرياضيات": "Σ", "الفيزياء": "🧪", "الأحياء": "🔬", "الكيمياء": "⚗️",
      "اللغة العربية": "📖", "اللغة الإنجليزية": "🔤", "التاريخ": "📜", "الجغرافيا": "🌍",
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
        <button 
          onClick={() => setIsManageMode(!isManageMode)}
          className={cn(
            "w-12 h-12 flex items-center justify-center rounded-2xl transition-all active:scale-95",
            isManageMode ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-secondary text-muted-foreground"
          )}
        >
          <Settings2 size={24} />
        </button>
      </div>

      <div className="space-y-6">
        {/* Search & Action */}
        <div className="flex gap-3">
          <div className="relative flex-1 group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
            <Input 
              placeholder="ابحث عن مادة..." 
              className="pr-12 h-14 bg-secondary/50 border-none rounded-2xl text-lg text-right focus-visible:ring-2 focus-visible:ring-primary/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {isManageMode && (
            <Button 
              onClick={() => { setIsAdding({ type: "subject" }); setNewName(""); setNewIcon("📚"); }}
              className="h-14 w-14 rounded-2xl bg-primary shadow-lg shadow-primary/20"
            >
              <Plus size={24} />
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Filter size={16} />
            <span className="text-sm font-bold">تم العثور على {filteredSubjects.length} مادة</span>
          </div>
          {!isManageMode && (
            <div className="flex items-center gap-2 text-primary font-black text-sm">
              <Sparkles size={16} />
              <span>استكشف المحتوى</span>
            </div>
          )}
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredSubjects.map((sub, index) => {
              const qCount = getQuestionCount(sub.id);
              const subUnits = units.filter(u => u.subjectId === sub.id);
              
              return (
                <motion.div
                  key={sub.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative"
                >
                  <div className={cn(
                    "relative overflow-hidden rounded-[2.5rem] bg-card border border-white/5 transition-all shadow-sm",
                    !isManageMode && "hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/5 active:scale-95"
                  )}>
                    {/* Management Overlays */}
                    {isManageMode && (
                      <div className="absolute top-4 left-4 z-20 flex gap-2">
                        <button 
                          onClick={() => { setEditingItem({ id: sub.id, type: "subject", name: sub.name, icon: sub.icon }); setNewName(sub.name); setNewIcon(sub.icon || "📚"); }}
                          className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-lg"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(sub.id, "subject")}
                          className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}

                    <Link href={isManageMode ? "#" : `/select-questions?subjectId=${sub.id}`} className="block p-6">
                      <div className="flex flex-col items-center justify-center gap-3 text-center">
                        {/* Decorative Background Icon */}
                        <div className="absolute -left-4 -bottom-4 opacity-5 rotate-12 group-hover:scale-125 transition-transform duration-500">
                          <span className="text-8xl">{getSubjectIcon(sub.name, sub.icon)}</span>
                        </div>

                        <div className="w-20 h-20 rounded-[1.75rem] bg-primary/10 flex items-center justify-center text-5xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-inner">
                          <span>{getSubjectIcon(sub.name, sub.icon)}</span>
                        </div>
                        
                        <div className="z-10">
                          <h3 className="font-black text-xl group-hover:text-primary transition-colors">{sub.name}</h3>
                          <div className="flex items-center justify-center gap-4 mt-2">
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                              <BookOpen size={10} className="text-primary" />
                              {qCount} سؤال
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                              <Layers size={10} className="text-blue-500" />
                              {subUnits.length} وحدات
                            </span>
                          </div>
                        </div>

                        {!isManageMode && (
                          <div className="absolute top-6 left-6 w-8 h-8 rounded-xl bg-secondary/50 flex items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                            <ChevronLeft size={16} />
                          </div>
                        )}

                        {qCount > 10 && (
                          <div className="absolute top-6 right-6 flex items-center gap-1 px-3 py-1 rounded-full bg-orange-500/10 text-orange-500 text-[10px] font-black border border-orange-500/20 shadow-sm">
                            <Trophy size={10} />
                            مميز
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Sub-items in manage mode */}
                    {isManageMode && (
                      <div className="px-6 pb-6 space-y-3 border-t border-white/5 pt-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-muted-foreground flex items-center gap-1">
                            <Layers size={12} /> الوحدات
                          </span>
                          <button 
                            onClick={() => { setIsAdding({ type: "unit", parentId: sub.id }); setNewName(""); }}
                            className="text-[10px] font-black text-primary hover:underline flex items-center gap-1"
                          >
                            <Plus size={10} /> إضافة وحدة
                          </button>
                        </div>
                        <div className="space-y-2">
                          {subUnits.map(unit => {
                            const unitTopics = topics.filter(t => t.unitId === unit.id);
                            return (
                              <div key={unit.id} className="p-3 rounded-2xl bg-secondary/30 border border-white/5">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-bold truncate pr-1">{unit.name}</span>
                                  <div className="flex gap-1">
                                    <button onClick={() => { setEditingItem({ id: unit.id, type: "unit", name: unit.name }); setNewName(unit.name); }} className="p-1.5 rounded-lg hover:bg-primary/20 text-primary transition-colors"><Edit2 size={12} /></button>
                                    <button onClick={() => handleDelete(unit.id, "unit")} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-500 transition-colors"><Trash2 size={12} /></button>
                                  </div>
                                </div>
                                <div className="mt-2 pt-2 border-t border-white/5 space-y-2">
                                  <div className="flex items-center justify-between text-[10px] font-black text-muted-foreground/60">
                                    <span className="flex items-center gap-1"><BookMarked size={10} /> الدروس ({unitTopics.length})</span>
                                    <button onClick={() => { setIsAdding({ type: "topic", parentId: unit.id }); setNewName(""); }} className="text-blue-500 hover:underline">إضافة درس</button>
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {unitTopics.map(topic => (
                                      <div key={topic.id} className="group/topic flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-bold">
                                        <span>{topic.name}</span>
                                        <div className="flex opacity-0 group-hover/topic:opacity-100 transition-opacity">
                                          <button onClick={() => { setEditingItem({ id: topic.id, type: "topic", name: topic.name }); setNewName(topic.name); }} className="text-primary hover:scale-110"><Edit2 size={8} /></button>
                                          <button onClick={() => handleDelete(topic.id, "topic")} className="text-red-500 hover:scale-110 mr-0.5"><Trash2 size={8} /></button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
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

      {/* Management Dialogs */}
      <AnimatePresence>
        {(isAdding || editingItem) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-card w-full max-w-md rounded-[2.5rem] border border-white/10 p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    {editingItem ? <Edit2 size={24} /> : <Plus size={24} />}
                  </div>
                  <h3 className="text-2xl font-black">
                    {editingItem ? "تعديل" : "إضافة جديد"}
                  </h3>
                </div>
                <button onClick={() => { setIsAdding(null); setEditingItem(null); }} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-secondary hover:bg-secondary/80 transition-colors">
                  <X size={24} />
                </button>
              </div>

              {(isAdding?.type === "subject" || editingItem?.type === "subject") && (
                <div className="space-y-4">
                  <label className="text-sm font-bold text-muted-foreground pr-2">الأيقونة (Emoji)</label>
                  <div className="grid grid-cols-5 gap-2 p-3 bg-secondary/30 rounded-2xl">
                    {["📚", "🧪", "📐", "🌍", "🧬", "📜", "💻", "🎨", "⚽", "🎼"].map(emoji => (
                      <button 
                        key={emoji} 
                        onClick={() => setNewIcon(emoji)}
                        className={cn(
                          "w-12 h-12 flex items-center justify-center rounded-xl text-2xl transition-all",
                          newIcon === emoji ? "bg-primary shadow-lg scale-110" : "hover:bg-white/5 opacity-50 hover:opacity-100"
                        )}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <label className="text-sm font-bold text-muted-foreground pr-2">الاسم</label>
                <Input 
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="أدخل الاسم هنا..."
                  className="h-16 bg-secondary/50 border-none rounded-2xl text-xl text-right px-6 focus:ring-2 focus:ring-primary/50"
                  onKeyDown={(e) => e.key === "Enter" && (editingItem ? handleEdit() : handleAdd())}
                />
              </div>

              <Button 
                onClick={editingItem ? handleEdit : handleAdd}
                className="w-full h-16 rounded-[1.5rem] bg-primary text-xl font-black shadow-xl shadow-primary/20 active:scale-95 transition-all"
              >
                <CheckCircle2 className="ml-2" size={24} />
                {editingItem ? "حفظ التعديلات" : "إضافة العنصر"}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
