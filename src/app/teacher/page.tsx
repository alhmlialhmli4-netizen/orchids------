"use client";

import { useState, useEffect, useRef } from "react";
import { 
  ChevronRight, 
  Download, 
  Plus, 
  ListFilter, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Circle, 
  Search, 
  Loader2,
  BookOpen,
  GraduationCap,
  Calendar,
  FileText,
  Upload,
  Settings2,
  Info,
  X,
  Layers,
  BookMarked
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";

interface Question {
  id: number;
  text: string;
  subjectId: number;
  levelId: number;
  termId: number;
  subjectName: string;
  levelName: string;
  termName: string;
  type: "mcq" | "tf";
  topic: string;
  unit: string;
  options: string | null;
  correctAnswer: string;
  status: string;
  imageUrl?: string;
  isSystem?: boolean;
}

interface MetadataItem {
  id: number;
  name: string;
  icon?: string;
  isSystem?: boolean;
  subjectId?: number;
  unitId?: number;
}

const EMOJI_OPTIONS = ["📚", "🧪", "📐", "🌍", "🧬", "📜", "💻", "🎨", "⚽", "🎼"];

export default function TeacherMode() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<MetadataItem[]>([]);
  const [levels, setLevels] = useState<MetadataItem[]>([]);
  const [terms, setTerms] = useState<MetadataItem[]>([]);
  const [units, setUnits] = useState<MetadataItem[]>([]);
  const [topics, setTopics] = useState<MetadataItem[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [activeTab, setActiveTab] = useState("questions");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Question Form State
  const [questionType, setQuestionType] = useState<"mcq" | "tf">("mcq");
  const [text, setText] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [imageUrl, setImageUrl] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [selectedCorrect, setSelectedCorrect] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Metadata Form State
  const [newItemName, setNewItemName] = useState("");
  const [newItemIcon, setNewItemIcon] = useState("📚");
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [editingMetadata, setEditingMetadata] = useState<{ id: number, type: string } | null>(null);

  // Refs for scrolling
  const subjectsRef = useRef<HTMLDivElement>(null);
  const levelsRef = useRef<HTMLDivElement>(null);
  const termsRef = useRef<HTMLDivElement>(null);
  const unitsRef = useRef<HTMLDivElement>(null);
  const topicsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/teacher/data");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();

      setQuestions(data.questions || []);
      setSubjects(data.subjects || []);
      setLevels(data.levels || []);
      setTerms(data.terms || []);
      setUnits(data.units || []);
      setTopics(data.topics || []);

      if (data.subjects?.length > 0 && !selectedSubject) setSelectedSubject(data.subjects[0].id.toString());
      if (data.levels?.length > 0 && !selectedLevel) setSelectedLevel(data.levels[0].id.toString());
      if (data.terms?.length > 0 && !selectedTerm) setSelectedTerm(data.terms[0].id.toString());

    } catch (error) {
      toast.error("فشل في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/questions?query=${e.target.value}`);
        if (!res.ok) return;
        const data = await res.json();
        setQuestions(Array.isArray(data) ? data : []);
      } catch (err) { console.error("Search error:", err); }
    }, 500);
    return () => clearTimeout(timer);
  };

  const handleAddQuestion = async () => {
    if (!text) return toast.error("يرجى كتابة نص السؤال");
    if (!selectedSubject || !selectedLevel || !selectedTerm) return toast.error("يرجى اختيار التصنيفات");
    
    const unitName = units.find(u => u.id.toString() === selectedUnitId)?.name || "عام";
    const topicName = topics.find(t => t.id.toString() === selectedTopicId)?.name || "عام";

    if (questionType === "mcq") {
      if (options.some(opt => !opt)) return toast.error("يرجى ملء جميع الخيارات");
      if (selectedCorrect === null) return toast.error("يرجى اختيار الإجابة الصحيحة");
    } else {
      if (selectedCorrect === null) return toast.error("يرجى اختيار الإجابة الصحيحة");
    }

    try {
      setSubmitting(true);
      const url = editingId ? `/api/questions/${editingId}` : "/api/questions";
      const method = editingId ? "PATCH" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          subjectId: selectedSubject,
          type: questionType,
          levelId: selectedLevel,
          termId: selectedTerm,
          topic: topicName,
          unit: unitName,
          imageUrl,
          options: questionType === "mcq" ? options : ["صح", "خطأ"],
          correctAnswer: selectedCorrect.toString(),
        }),
      });

      if (res.ok) {
        toast.success(editingId ? "تم تحديث السؤال" : "تم إضافة السؤال");
        resetForm();
        fetchAllData();
      } else {
        const err = await res.json();
        toast.error(err.error || "حدث خطأ أثناء الحفظ");
      }
    } catch (error) { toast.error("خطأ في الاتصال"); }
    finally { setSubmitting(false); }
  };

  const resetForm = () => {
    setText("");
    setOptions(["", "", "", ""]);
    setSelectedCorrect(null);
    setEditingId(null);
    setSelectedUnitId("");
    setSelectedTopicId("");
    setImageUrl("");
  };

  const handleDeleteQuestion = async (id: number) => {
    if (!confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم الحذف");
        setQuestions(questions.filter(q => q.id !== id));
      }
    } catch (error) { toast.error("فشل الحذف"); }
  };

  const handleEditQuestion = (q: Question) => {
    setEditingId(q.id);
    setText(q.text);
    setSelectedSubject(q.subjectId.toString());
    setQuestionType(q.type);
    setSelectedLevel(q.levelId.toString());
    setSelectedTerm(q.termId.toString());
    setImageUrl(q.imageUrl || "");
    
    // Find matching unit and topic IDs
    const matchedUnit = units.find(u => u.name === q.unit && u.subjectId === q.subjectId);
    if (matchedUnit) {
      setSelectedUnitId(matchedUnit.id.toString());
      const matchedTopic = topics.find(t => t.name === q.topic && t.unitId === matchedUnit.id);
      if (matchedTopic) setSelectedTopicId(matchedTopic.id.toString());
    }

    if (q.options) {
      try {
        const parsedOptions = JSON.parse(q.options);
        if (q.type === 'mcq') setOptions(parsedOptions);
      } catch (e) { setOptions(["", "", "", ""]); }
    }
    setSelectedCorrect(parseInt(q.correctAnswer));
    setActiveTab("questions");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error("حجم الصورة كبير جداً");
    const reader = new FileReader();
    reader.onload = (event) => setImageUrl(event.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleAddOrEditMetadata = async (type: string) => {
    if (!newItemName) return toast.error("يرجى إدخال الاسم");
    try {
      setSubmitting(true);
      const isEditing = editingMetadata && editingMetadata.type === type;
      const url = isEditing ? `/api/${type}/${editingMetadata!.id}` : `/api/${type}`;
      const method = isEditing ? "PATCH" : "POST";
      
      const body: any = { name: newItemName };
      if (type === 'subjects') body.icon = newItemIcon;
      if (type === 'units') body.subjectId = selectedParentId;
      if (type === 'topics') body.unitId = selectedParentId;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      
      if (res.ok) {
        toast.success("تم بنجاح");
        setNewItemName("");
        setEditingMetadata(null);
        setSelectedParentId("");
        fetchAllData();
      }
    } catch (error) { toast.error("فشل في العملية"); }
    finally { setSubmitting(false); }
  };

  const handleDeleteMetadata = async (type: string, id: number) => {
    if (!confirm("سيتم حذف العنصر، هل أنت متأكد؟")) return;
    try {
      const res = await fetch(`/api/${type}/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم الحذف");
        fetchAllData();
      }
    } catch (error) { toast.error("فشل في الحذف"); }
  };

  const handleEditMetadata = (item: MetadataItem, type: string) => {
    setNewItemName(item.name);
    if (type === 'subjects') setNewItemIcon(item.icon || "📚");
    if (type === 'units') setSelectedParentId(item.subjectId?.toString() || "");
    if (type === 'topics') setSelectedParentId(item.unitId?.toString() || "");
    setEditingMetadata({ id: item.id, type });
    
    const refs: any = { 'subjects': subjectsRef, 'academic-levels': levelsRef, 'terms': termsRef, 'units': unitsRef, 'topics': topicsRef };
    refs[type]?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 md:px-6 space-y-6 md:space-y-8 py-4 pb-20" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white hover:bg-secondary/80 transition-colors">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl md:text-2xl font-black">لوحة التحكم</h1>
        <div className="w-10" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-3 h-14 bg-secondary/50 rounded-2xl p-1 mb-8">
          <TabsTrigger value="questions" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white font-bold transition-all">الأسئلة</TabsTrigger>
          <TabsTrigger value="classifications" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white font-bold transition-all">التصنيفات</TabsTrigger>
          <TabsTrigger value="models" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white font-bold transition-all">النماذج</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-8 mt-0">
          <div className="space-y-4 bg-card/30 p-6 rounded-[2.5rem] border border-white/5 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-primary">
                <Plus size={20} />
                <span className="text-lg font-black">{editingId ? "تعديل سؤال" : "إضافة سؤال جديد"}</span>
              </div>
              {editingId && (
                 <Button onClick={resetForm} variant="ghost" className="h-8 rounded-lg text-red-500 hover:bg-red-500/10 px-2">
                   <X size={16} className="ml-1" /> إلغاء
                 </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="h-12 bg-secondary border-none rounded-2xl text-sm">
                  <SelectValue placeholder="السنة الدراسية" />
                </SelectTrigger>
                <SelectContent>{levels.map(l => <SelectItem key={l.id} value={l.id.toString()}>{l.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                <SelectTrigger className="h-12 bg-secondary border-none rounded-2xl text-sm">
                  <SelectValue placeholder="الفصل الدراسي" />
                </SelectTrigger>
                <SelectContent>{terms.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="h-12 bg-secondary border-none rounded-2xl text-sm">
                  <SelectValue placeholder="المادة" />
                </SelectTrigger>
                <SelectContent>{subjects.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={selectedUnitId} onValueChange={setSelectedUnitId}>
                <SelectTrigger className="h-12 bg-secondary border-none rounded-2xl text-sm">
                  <SelectValue placeholder="الوحدة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">عام</SelectItem>
                  {units.filter(u => u.subjectId?.toString() === selectedSubject).map(u => <SelectItem key={u.id} value={u.id.toString()}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={selectedTopicId} onValueChange={setSelectedTopicId}>
                <SelectTrigger className="h-12 bg-secondary border-none rounded-2xl text-sm">
                  <SelectValue placeholder="الدرس" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">عام</SelectItem>
                  {topics.filter(t => t.unitId?.toString() === selectedUnitId).map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-secondary/50 rounded-2xl p-1 flex">
              <button onClick={() => { setQuestionType("mcq"); setSelectedCorrect(null); }} className={cn("flex-1 py-3 rounded-xl text-sm font-bold transition-all", questionType === "mcq" ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}>اختيار من متعدد</button>
              <button onClick={() => { setQuestionType("tf"); setSelectedCorrect(null); }} className={cn("flex-1 py-3 rounded-xl text-sm font-bold transition-all", questionType === "tf" ? "bg-primary text-white shadow-lg" : "text-muted-foreground")}>صح أو خطأ</button>
            </div>

            <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب نص السؤال هنا..." className="min-h-[120px] bg-secondary border-none rounded-[1.5rem] p-5 resize-none text-lg focus-visible:ring-1 focus-visible:ring-primary/50" />

            <div className="space-y-3">
              <label className="text-sm font-bold block">صورة توضيحية (اختياري)</label>
              <div className="flex flex-col gap-3">
                {imageUrl ? (
                  <div className="relative group w-full aspect-video rounded-2xl overflow-hidden bg-secondary border-2 border-primary/20">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button onClick={() => setImageUrl("")} variant="destructive" size="sm" className="h-9 rounded-xl">حذف</Button>
                      <Button onClick={() => fileInputRef.current?.click()} variant="secondary" size="sm" className="h-9 rounded-xl">تغيير</Button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => fileInputRef.current?.click()} className="w-full py-10 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 text-muted-foreground hover:bg-secondary/30 transition-all group">
                    <Upload size={24} className="group-hover:text-primary transition-colors" />
                    <span className="text-sm font-bold">انقر لرفع صورة توضيحية</span>
                  </button>
                )}
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
              </div>
            </div>

            <div className="space-y-4">
              {questionType === "mcq" ? (
                <div className="grid gap-3">
                  {options.map((opt, i) => (
                    <div key={i} className={cn("flex items-center gap-3 p-3 pr-5 rounded-2xl bg-secondary border-2 transition-all", selectedCorrect === i ? "border-primary bg-primary/5" : "border-transparent")}>
                      <Input value={opt} onChange={(e) => { const newOpts = [...options]; newOpts[i] = e.target.value; setOptions(newOpts); }} placeholder={`الخيار ${i + 1}`} className="bg-transparent border-none h-8 p-0 text-right text-base font-bold focus-visible:ring-0" />
                      <button onClick={() => setSelectedCorrect(i)} className="shrink-0">{selectedCorrect === i ? <CheckCircle2 className="text-primary" size={26} /> : <Circle className="text-muted-foreground/30" size={26} />}</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {[0, 1].map((i) => (
                    <button key={i} onClick={() => setSelectedCorrect(i)} className={cn("flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all gap-3 active:scale-95", selectedCorrect === i ? "bg-primary/10 border-primary text-primary" : "bg-secondary border-transparent text-muted-foreground")}>
                      {i === 0 ? <CheckCircle2 size={32} /> : <Circle size={32} />}
                      <span className="font-black text-xl">{i === 0 ? "صح" : "خطأ"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button onClick={handleAddQuestion} disabled={submitting} className="w-full h-14 rounded-2xl bg-primary text-lg font-black shadow-xl shadow-primary/20 gap-3 mt-4">
              {submitting ? <Loader2 className="animate-spin" /> : (editingId ? <CheckCircle2 size={24} /> : <Plus size={24} />)}
              {editingId ? "حفظ التعديلات" : "إضافة السؤال"}
            </Button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-black flex items-center gap-2"><ListFilter size={20} className="text-primary" /> بنك الأسئلة</h3>
              <span className="bg-secondary px-4 py-1 rounded-full text-xs font-bold text-muted-foreground">{questions.length} سؤال</span>
            </div>
            <div className="relative group">
              <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
              <Input value={searchQuery} onChange={handleSearch} placeholder="ابحث عن سؤال..." className="pr-14 bg-card border border-white/5 h-14 rounded-2xl text-right shadow-inner" />
            </div>
            <div className="space-y-4">
              {loading ? <div className="flex flex-col items-center py-20 gap-4"><Loader2 className="w-10 h-10 animate-spin text-primary" /><span className="font-bold">جاري التحميل...</span></div> : questions.map((q) => (
                <div key={q.id} className="bg-card border border-white/5 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-5 space-y-5 hover:border-primary/30 transition-all shadow-sm overflow-hidden">
                  <div className="flex items-start justify-between gap-4 md:gap-6">
                    <div className="flex flex-col gap-2 shrink-0">
                      {!q.isSystem && (
                        <>
                          <button onClick={() => handleEditQuestion(q)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all"><Edit2 size={18} /></button>
                          <button onClick={() => handleDeleteQuestion(q.id)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"><Trash2 size={18} /></button>
                        </>
                      )}
                    </div>
                    <div className="flex-1 text-right min-w-0">
                      <div className="flex items-center justify-end gap-2 mb-2">
                         {q.isSystem && <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-500">نظامي</span>}
                         <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">{q.type === 'mcq' ? 'اختيار من متعدد' : 'صح/خطأ'}</span>
                      </div>
                      {q.imageUrl && <div className="mb-3 rounded-xl overflow-hidden border border-white/5 bg-secondary/30 aspect-video max-w-sm ml-auto"><img src={q.imageUrl} alt="Question" className="w-full h-full object-contain" /></div>}
                      <p className="text-base md:text-lg font-bold leading-relaxed break-words">{q.text}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-white/5">
                    <div className="px-3 py-1.5 rounded-xl bg-secondary text-[10px] font-bold text-muted-foreground flex items-center gap-1"><BookOpen size={12} className="text-primary"/>{q.subjectName}</div>
                    <div className="px-3 py-1.5 rounded-xl bg-secondary text-[10px] font-bold text-muted-foreground flex items-center gap-1"><GraduationCap size={12} className="text-purple-500"/>{q.levelName}</div>
                    <div className="px-3 py-1.5 rounded-xl bg-secondary text-[10px] font-bold text-muted-foreground flex items-center gap-1"><Calendar size={12} className="text-orange-500"/>{q.termName}</div>
                    {q.unit && <div className="px-3 py-1.5 rounded-xl bg-blue-500/5 text-[10px] font-bold text-blue-500 flex items-center gap-1"><Layers size={12}/>{q.unit}</div>}
                    {q.topic && <div className="px-3 py-1.5 rounded-xl bg-primary/5 text-[10px] font-bold text-primary flex items-center gap-1"><BookMarked size={12}/>{q.topic}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="classifications" className="space-y-8 mt-0">
          <div className="grid gap-6">
            {[
              { title: "إدارة المواد", type: "subjects", icon: BookOpen, color: "text-primary", ref: subjectsRef, data: subjects },
              { title: "إدارة المراحل", type: "academic-levels", icon: GraduationCap, color: "text-purple-500", ref: levelsRef, data: levels },
              { title: "إدارة الفصول", type: "terms", icon: Calendar, color: "text-orange-500", ref: termsRef, data: terms },
              { title: "إدارة الوحدات", type: "units", icon: Layers, color: "text-blue-500", ref: unitsRef, data: units, parent: subjects, parentLabel: "اختر المادة", parentType: "subjectId" },
              { title: "إدارة الدروس", type: "topics", icon: BookMarked, color: "text-green-500", ref: topicsRef, data: topics, parent: units, parentLabel: "اختر الوحدة", parentType: "unitId" }
            ].map((section) => (
              <div key={section.type} ref={section.ref} className={cn("bg-card border rounded-[1.5rem] md:rounded-[2.5rem] p-4 md:p-6 space-y-4 shadow-lg transition-all duration-500", editingMetadata?.type === section.type ? "border-primary ring-1 ring-primary/20" : "border-white/5")}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg md:text-xl font-black flex items-center gap-2"><section.icon className={section.color} size={20} />{section.title}</h3>
                  {editingMetadata?.type === section.type && <Button onClick={() => { setEditingMetadata(null); setNewItemName(""); setSelectedParentId(""); }} variant="ghost" size="sm" className="text-red-500 bg-red-500/5 hover:bg-red-500/10 h-8 md:h-9"><X size={14} className="ml-1" />إلغاء</Button>}
                </div>
                <div className="space-y-3">
                  {section.type === 'subjects' && (
                    <div className="flex gap-1 bg-secondary p-1 rounded-xl overflow-x-auto no-scrollbar">
                      {EMOJI_OPTIONS.map(emoji => <button key={emoji} onClick={() => setNewItemIcon(emoji)} className={cn("w-9 h-9 md:w-10 md:h-10 shrink-0 flex items-center justify-center rounded-lg text-xl transition-all", newItemIcon === emoji ? "bg-primary shadow-inner" : "hover:bg-white/5")}>{emoji}</button>)}
                    </div>
                  )}
                  {section.parent && (
                    <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                      <SelectTrigger className="h-11 md:h-12 bg-secondary border-none rounded-xl text-sm"><SelectValue placeholder={section.parentLabel} /></SelectTrigger>
                      <SelectContent>{section.parent.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                  <div className="flex gap-2">
                    <Input value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="الاسم..." className="h-11 md:h-12 bg-secondary border-none rounded-xl text-right flex-1 min-w-0" />
                    <Button onClick={() => handleAddOrEditMetadata(section.type)} disabled={submitting} className="h-11 md:h-12 px-4 md:px-8 rounded-xl bg-primary font-bold shrink-0">{editingMetadata?.type === section.type ? 'حفظ' : 'إضافة'}</Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-4">
                  {section.data.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 group hover:bg-secondary transition-colors gap-2 overflow-hidden">
                      <span className="font-bold text-sm flex items-center gap-2 truncate min-w-0">
                        {item.isSystem && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                        <span className="truncate">{item.name}</span>
                        {item.icon && <span className="text-lg opacity-80 shrink-0">{item.icon}</span>}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!item.isSystem ? (
                          <>
                            <button onClick={() => handleEditMetadata(item, section.type)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all"><Edit2 size={14} /></button>
                            <button onClick={() => handleDeleteMetadata(section.type, item.id)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"><Trash2 size={14} /></button>
                          </>
                        ) : <Settings2 size={12} className="text-muted-foreground/30" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-8 mt-0">
          <div className="bg-card border border-white/5 rounded-[2.5rem] p-8 text-center shadow-xl space-y-6">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary"><FileText size={40} /></div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black">تحميل قالب الأسئلة</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">حمل ملف JSON الجاهز لتعبئة الأسئلة دفعة واحدة.</p>
            </div>
            <Button onClick={() => {
              const template = [{ text: "سؤال تجريبي", subjectId: 1, levelId: 1, termId: 1, type: "mcq", topic: "درس", unit: "وحدة", options: ["1","2","3","4"], correctAnswer: "0" }];
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(template, null, 2));
              const a = document.createElement('a'); a.href = dataStr; a.download = "template.json"; a.click();
            }} variant="outline" className="w-full h-16 rounded-2xl border-2 border-primary/20 font-black">تحميل القالب (JSON)</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
