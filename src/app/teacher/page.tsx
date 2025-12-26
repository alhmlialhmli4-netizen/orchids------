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
  AlertCircle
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
    isSystem?: boolean;
  }

interface MetadataItem {
  id: number;
  name: string;
  icon?: string;
  isSystem?: boolean;
}

const EMOJI_OPTIONS = ["📚", "🧪", "📐", "🌍", "🧬", "📜", "💻", "🎨", "⚽", "🎼"];

export default function TeacherMode() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<MetadataItem[]>([]);
  const [levels, setLevels] = useState<MetadataItem[]>([]);
  const [terms, setTerms] = useState<MetadataItem[]>([]);
  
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
  const [topic, setTopic] = useState("");
  const [unit, setUnit] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [selectedCorrect, setSelectedCorrect] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Metadata Form State
  const [newItemName, setNewItemName] = useState("");
  const [newItemIcon, setNewItemIcon] = useState("📚");
  const [editingMetadata, setEditingMetadata] = useState<{ id: number, type: "subjects" | "academic-levels" | "terms" } | null>(null);

  // Refs for scrolling
  const subjectsRef = useRef<HTMLDivElement>(null);
  const levelsRef = useRef<HTMLDivElement>(null);
  const termsRef = useRef<HTMLDivElement>(null);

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
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) return;
        const data = await res.json();
        setQuestions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Search error:", err);
      }
    }, 500);
    return () => clearTimeout(timer);
  };

  const handleAddQuestion = async () => {
    if (!text) return toast.error("يرجى كتابة نص السؤال");
    if (!selectedSubject || !selectedLevel || !selectedTerm) return toast.error("يرجى اختيار التصنيفات");
    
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
            topic: topic || "عام",
            unit: unit || "الوحدة الأولى",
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
    } catch (error) {
      toast.error("خطأ في الاتصال");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setText("");
    setOptions(["", "", "", ""]);
    setSelectedCorrect(null);
    setEditingId(null);
    setTopic("");
    setUnit("");
    setImageUrl("");
  };

  const handleDeleteQuestion = async (id: number) => {
    try {
      const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم الحذف");
        setQuestions(questions.filter(q => q.id !== id));
      } else {
        const err = await res.json();
        toast.error(err.error || "فشل الحذف");
      }
    } catch (error) {
      toast.error("فشل الحذف");
    }
  };

  const handleEditQuestion = (q: Question) => {
    setEditingId(q.id);
    setText(q.text);
    setSelectedSubject(q.subjectId.toString());
    setQuestionType(q.type);
    setSelectedLevel(q.levelId.toString());
    setSelectedTerm(q.termId.toString());
    setTopic(q.topic);
    setUnit(q.unit || "");
    setImageUrl(q.imageUrl || "");
    if (q.options) {
      try {
        const parsedOptions = JSON.parse(q.options);
        if (q.type === 'mcq') setOptions(parsedOptions);
      } catch (e) {
        setOptions(["", "", "", ""]);
      }
    }
    setSelectedCorrect(parseInt(q.correctAnswer));
    setActiveTab("questions");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
      toast.error("حجم الصورة يجب أن يكون أقل من 2 ميجابايت");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setImageUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddOrEditMetadata = async (type: "subjects" | "academic-levels" | "terms") => {
    if (!newItemName) return toast.error("يرجى إدخال الاسم");
    try {
      setSubmitting(true);
      const isEditing = editingMetadata && editingMetadata.type === type;
      const url = isEditing ? `/api/${type}/${editingMetadata!.id}` : `/api/${type}`;
      const method = isEditing ? "PATCH" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: newItemName, 
          icon: type === 'subjects' ? newItemIcon : undefined 
        })
      });
      
      if (res.ok) {
        toast.success(isEditing ? "تم التعديل بنجاح" : "تمت الإضافة بنجاح");
        setNewItemName("");
        setEditingMetadata(null);
        fetchAllData();
      } else {
        const error = await res.json();
        toast.error(error.error || "حدث خطأ ما");
      }
    } catch (error) {
      toast.error("فشل في العملية");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMetadata = async (type: "subjects" | "academic-levels" | "terms", id: number) => {
    try {
      const res = await fetch(`/api/${type}/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم الحذف");
        fetchAllData();
      } else {
        const error = await res.json();
        toast.error(error.error || "فشل الحذف");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
    }
  };

  const handleEditMetadata = (item: MetadataItem, type: "subjects" | "academic-levels" | "terms") => {
    setNewItemName(item.name);
    if (type === 'subjects') setNewItemIcon(item.icon || "📚");
    setEditingMetadata({ id: item.id, type });
    
    // Scroll to the specific section instead of top of page
    const refs = {
      'subjects': subjectsRef,
      'academic-levels': levelsRef,
      'terms': termsRef
    };
    
    refs[type]?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const downloadTemplate = () => {
    const template = [
      {
        text: "مثال لسؤال اختيار من متعدد",
        subjectId: subjects[0]?.id || 1,
        levelId: levels[0]?.id || 1,
        termId: terms[0]?.id || 1,
        type: "mcq",
        topic: "موضوع تجريبي",
        options: ["خيار 1", "خيار 2", "خيار 3", "خيار 4"],
        correctAnswer: "0"
      },
      {
        text: "مثال لسؤال صح أو خطأ",
        subjectId: subjects[0]?.id || 1,
        levelId: levels[0]?.id || 1,
        termId: terms[0]?.id || 1,
        type: "tf",
        topic: "موضوع تجريبي",
        options: ["صح", "خطأ"],
        correctAnswer: "0"
      }
    ];
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(template, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "question_template.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 md:px-6 space-y-6 md:space-y-8 py-4 pb-20 overflow-x-hidden" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <Link href="/" className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-secondary text-white hover:bg-secondary/80 transition-colors">
          <ChevronRight size={22} md-size={24} />
        </Link>
        <h1 className="text-xl md:text-2xl font-black">لوحة التحكم</h1>
        <div className="w-9 md:w-10" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-3 h-11 md:h-14 bg-secondary/50 rounded-xl md:rounded-2xl p-1 mb-6 md:mb-8">
          <TabsTrigger value="questions" className="rounded-lg md:rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white text-[10px] md:text-sm font-bold transition-all">
            الأسئلة
          </TabsTrigger>
          <TabsTrigger value="classifications" className="rounded-lg md:rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white text-[10px] md:text-sm font-bold transition-all">
            التصنيفات
          </TabsTrigger>
          <TabsTrigger value="models" className="rounded-lg md:rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white text-[10px] md:text-sm font-bold transition-all">
            النماذج
          </TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-6 md:space-y-8 mt-0">
          {/* Create Section */}
          <div className="space-y-4 bg-card/30 p-4 md:p-6 rounded-3xl md:rounded-[2.5rem] border border-white/5 shadow-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-primary">
                <Plus size={20} />
                <span className="text-base md:text-lg font-black">{editingId ? "تعديل سؤال" : "إضافة سؤال جديد"}</span>
              </div>
              {editingId && (
                 <Button onClick={resetForm} variant="ghost" className="h-8 rounded-lg text-red-500 hover:bg-red-500/10 px-2">
                   <X size={16} className="ml-1" />
                   إلغاء
                 </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="h-11 md:h-12 bg-secondary border-none rounded-xl md:rounded-2xl text-sm">
                  <SelectValue placeholder="المرحلة الدراسية" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map(l => <SelectItem key={l.id} value={l.id.toString()}>{l.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                <SelectTrigger className="h-11 md:h-12 bg-secondary border-none rounded-xl md:rounded-2xl text-sm">
                  <SelectValue placeholder="الفصل الدراسي" />
                </SelectTrigger>
                <SelectContent>
                  {terms.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="h-11 md:h-12 bg-secondary border-none rounded-xl md:rounded-2xl text-sm">
                  <SelectValue placeholder="المادة" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
                <Input 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="الموضوع (مثلاً: الجبر)"
                  className="h-11 md:h-12 bg-secondary border-none rounded-xl md:rounded-2xl text-right text-sm"
                />
                <Input 
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="الوحدة (مثلاً: الوحدة الأولى)"
                  className="h-11 md:h-12 bg-secondary border-none rounded-xl md:rounded-2xl text-right text-sm"
                />
              </div>

            <div className="bg-secondary/50 rounded-xl md:rounded-2xl p-1 flex">
              <button
                onClick={() => { setQuestionType("mcq"); setSelectedCorrect(null); }}
                className={cn(
                  "flex-1 py-2.5 md:py-3 rounded-lg md:rounded-xl text-xs md:text-sm font-bold transition-all flex items-center justify-center gap-2",
                  questionType === "mcq" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"
                )}
              >
                اختيار من متعدد
              </button>
              <button
                onClick={() => { setQuestionType("tf"); setSelectedCorrect(null); }}
                className={cn(
                  "flex-1 py-2.5 md:py-3 rounded-lg md:rounded-xl text-xs md:text-sm font-bold transition-all flex items-center justify-center gap-2",
                  questionType === "tf" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"
                )}
              >
                صح أو خطأ
              </button>
            </div>

            <div className="space-y-2">
              <Textarea 
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="اكتب نص السؤال هنا..." 
                className="min-h-[100px] md:min-h-[120px] bg-secondary border-none rounded-2xl md:rounded-[1.5rem] p-4 md:p-5 resize-none text-base md:text-lg leading-relaxed focus-visible:ring-1 focus-visible:ring-primary/50"
              />
            </div>

            {/* Image Upload/Preview */}
            <div className="space-y-3">
              <label className="text-xs md:text-sm font-bold block mb-1">صورة توضيحية (اختياري)</label>
              <div className="flex flex-col gap-3">
                {imageUrl ? (
                  <div className="relative group w-full aspect-video rounded-2xl overflow-hidden bg-secondary border-2 border-primary/20">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button onClick={() => setImageUrl("")} variant="destructive" size="sm" className="h-9 rounded-xl">
                        <Trash2 size={16} className="ml-1" />
                        حذف
                      </Button>
                      <Button onClick={() => fileInputRef.current?.click()} variant="secondary" size="sm" className="h-9 rounded-xl">
                        <Upload size={16} className="ml-1" />
                        تغيير
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 md:py-10 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 text-muted-foreground hover:bg-secondary/30 hover:border-primary/30 transition-all group"
                  >
                    <div className="p-3 bg-secondary rounded-xl group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <Upload size={24} />
                    </div>
                    <span className="text-xs md:text-sm font-bold">انقر لرفع صورة توضيحية</span>
                  </button>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs md:text-sm font-bold block mb-1">الإجابات</label>
              {questionType === "mcq" ? (
                <div className="grid gap-2 md:gap-3">
                  {options.map((opt, i) => (
                    <div key={i} className={cn(
                      "flex items-center gap-2 md:gap-3 p-2 md:p-3 pr-4 md:pr-5 rounded-xl md:rounded-2xl bg-secondary border-2 transition-all",
                      selectedCorrect === i ? "border-primary bg-primary/5" : "border-transparent"
                    )}>
                      <Input 
                        value={opt}
                        onChange={(e) => {
                          const newOpts = [...options];
                          newOpts[i] = e.target.value;
                          setOptions(newOpts);
                        }}
                        placeholder={`الخيار ${i + 1}`}
                        className="bg-transparent border-none h-8 p-0 focus-visible:ring-0 text-right text-sm md:text-base font-bold"
                      />
                      <button onClick={() => setSelectedCorrect(i)} className="shrink-0 transition-transform active:scale-90">
                        {selectedCorrect === i ? <CheckCircle2 className="text-primary" size={22} md-size={26} /> : <Circle className="text-muted-foreground/30" size={22} md-size={26} />}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  {[0, 1].map((i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedCorrect(i)}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 md:p-6 rounded-2xl md:rounded-3xl border-2 transition-all gap-2 md:gap-3 active:scale-95",
                        selectedCorrect === i ? "bg-primary/10 border-primary text-primary" : "bg-secondary border-transparent text-muted-foreground"
                      )}
                    >
                      {i === 0 ? <CheckCircle2 size={24} md-size={32} /> : <Circle size={24} md-size={32} />}
                      <span className="font-black text-lg md:text-xl">{i === 0 ? "صح" : "خطأ"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button 
              onClick={handleAddQuestion}
              disabled={submitting}
              className="w-full h-12 md:h-14 rounded-xl md:rounded-2xl bg-primary text-base md:text-lg font-black shadow-xl shadow-primary/20 gap-3 mt-4 transition-all active:scale-[0.98]"
            >
              {submitting ? <Loader2 className="animate-spin" /> : (editingId ? <CheckCircle2 size={20} md-size={24} /> : <Plus size={20} md-size={24} />)}
              {editingId ? "حفظ التعديلات" : "إضافة السؤال"}
            </Button>
          </div>

          {/* List Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-lg md:text-xl font-black flex items-center gap-2">
                <ListFilter size={18} md-size={20} className="text-primary" />
                بنك الأسئلة
              </h3>
              <span className="bg-secondary px-3 md:px-4 py-1 rounded-full text-[10px] md:text-xs font-bold text-muted-foreground">
                {questions.length} سؤال
              </span>
            </div>

            <div className="relative group">
              <Search className="absolute right-4 md:right-5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} md-size={20} />
              <Input 
                value={searchQuery}
                onChange={handleSearch}
                placeholder="ابحث عن سؤال، مادة، أو موضوع..." 
                className="pr-12 md:pr-14 bg-card border border-white/5 h-12 md:h-14 rounded-xl md:rounded-2xl text-right text-sm md:text-base shadow-inner focus-visible:ring-primary/30" 
              />
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 md:py-20 text-muted-foreground gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                  <span className="font-bold text-sm md:text-base">جاري تحميل بنك الأسئلة...</span>
                </div>
              ) : questions.length === 0 ? (
                <div className="bg-card/30 border-2 border-dashed border-white/5 rounded-3xl md:rounded-[2.5rem] py-16 md:py-20 text-center space-y-4">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-secondary/50 rounded-full flex items-center justify-center mx-auto">
                    <BookOpen size={32} md-size={40} className="text-muted-foreground/30" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-lg md:text-xl">لا توجد أسئلة بعد</p>
                    <p className="text-xs md:text-sm text-muted-foreground">ابدأ بإضافة أول سؤال لبنك الأسئلة الخاص بك</p>
                  </div>
                </div>
              ) : (
                questions.map((q) => (
                  <div key={q.id} className="bg-card border border-white/5 rounded-2xl md:rounded-[2rem] p-4 md:p-5 space-y-4 md:space-y-5 hover:border-primary/30 transition-all group shadow-sm">
                    <div className="flex items-start justify-between gap-4 md:gap-6">
                      <div className="flex flex-col gap-2">
                        {!q.isSystem ? (
                          <>
                            <button onClick={() => handleEditQuestion(q)} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg md:rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all shadow-sm active:scale-90">
                              <Edit2 size={16} md-size={18} />
                            </button>
                            <button onClick={() => handleDeleteQuestion(q.id)} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg md:rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-90">
                              <Trash2 size={16} md-size={18} />
                            </button>
                          </>
                        ) : (
                          <div className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg md:rounded-xl bg-secondary text-muted-foreground/30 cursor-not-allowed">
                            <Settings2 size={16} md-size={18} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 text-right">
                        <div className="flex items-center justify-end gap-2 mb-2">
                           {q.isSystem && (
                             <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 flex items-center gap-1">
                               <Settings2 size={10} />
                               نظامي
                             </span>
                           )}
                           <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                            {q.type === 'mcq' ? 'اختيار من متعدد' : 'صح/خطأ'}
                           </span>
                           <span className="text-[9px] md:text-[10px] font-bold px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                            ID: #{q.id}
                           </span>
                        </div>
                        {q.imageUrl && (
                          <div className="mb-3 rounded-xl overflow-hidden border border-white/5 bg-secondary/30 aspect-video max-w-sm ml-auto">
                            <img src={q.imageUrl} alt="Question illustration" className="w-full h-full object-contain" />
                          </div>
                        )}
                        <p className="text-base md:text-lg font-bold leading-relaxed">{q.text}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 md:gap-2 justify-end pt-2 border-t border-white/5">
                      <div className="flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-secondary text-[9px] md:text-[10px] font-bold text-muted-foreground">
                        <BookOpen size={10} md-size={12} className="text-primary" />
                        {q.subjectName}
                      </div>
                      <div className="flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-secondary text-[9px] md:text-[10px] font-bold text-muted-foreground">
                        <GraduationCap size={10} md-size={12} className="text-purple-500" />
                        {q.levelName}
                      </div>
                      <div className="flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-secondary text-[9px] md:text-[10px] font-bold text-muted-foreground">
                        <Calendar size={10} md-size={12} className="text-orange-500" />
                        {q.termName}
                      </div>
                        {q.topic && (
                          <div className="flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-primary/5 text-[9px] md:text-[10px] font-bold text-primary">
                            <Info size={10} md-size={12} />
                            {q.topic}
                          </div>
                        )}
                        {q.unit && (
                          <div className="flex items-center gap-1 px-2 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl bg-blue-500/5 text-[9px] md:text-[10px] font-bold text-blue-500">
                            <Layers size={10} md-size={12} />
                            {q.unit}
                          </div>
                        )}
                      </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="classifications" className="space-y-6 md:space-y-8 mt-0">
          <div className="grid gap-4 md:gap-6">
            {/* Subjects Management */}
            <div ref={subjectsRef} className={cn(
              "bg-card border rounded-3xl md:rounded-[2.5rem] p-3.5 md:p-6 space-y-4 shadow-lg overflow-hidden transition-all duration-500",
              editingMetadata?.type === 'subjects' ? "border-primary ring-1 ring-primary/20" : "border-white/5"
            )}>
              <div className="flex items-center justify-between mb-2 md:mb-4 px-1">
                <div className="flex flex-col">
                  <h3 className="text-lg md:text-xl font-black flex items-center gap-2">
                    <BookOpen className="text-primary" size={20} />
                    إدارة المواد
                  </h3>
                  {editingMetadata?.type === 'subjects' && (
                    <span className="text-[10px] md:text-xs text-primary font-bold animate-pulse">وضع التعديل نشط...</span>
                  )}
                </div>
                {editingMetadata?.type === 'subjects' && (
                  <Button onClick={() => { setEditingMetadata(null); setNewItemName(""); }} variant="ghost" size="sm" className="text-red-500 h-8 text-xs bg-red-500/5 hover:bg-red-500/10">
                    <X size={14} className="ml-1" />
                    إلغاء التعديل
                  </Button>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex flex-col gap-3">
                  <div className="flex gap-1 bg-secondary p-1 rounded-xl overflow-x-auto no-scrollbar scroll-smooth">
                    {EMOJI_OPTIONS.map(emoji => (
                      <button 
                        key={emoji} 
                        onClick={() => setNewItemIcon(emoji)}
                        className={cn(
                          "w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-lg text-lg md:text-xl transition-all shrink-0",
                          newItemIcon === emoji ? "bg-primary shadow-inner" : "hover:bg-white/5"
                        )}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="اسم المادة..." 
                      className="h-11 md:h-12 bg-secondary border-none rounded-xl text-right flex-1 text-sm min-w-0" 
                    />
                    <Button onClick={() => handleAddOrEditMetadata("subjects")} disabled={submitting} className="h-11 md:h-12 px-4 md:px-6 rounded-xl bg-primary font-bold text-sm shrink-0">
                      {editingMetadata?.type === 'subjects' ? 'حفظ' : 'إضافة'}
                    </Button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 md:mt-4">
                {subjects.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-2.5 md:p-3 rounded-xl bg-secondary/50 group hover:bg-secondary transition-colors overflow-hidden">
                    <span className="font-bold text-sm md:text-base flex items-center gap-2 truncate">
                      {s.isSystem && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                      <span className="truncate">{s.name}</span>
                      <span className="text-lg md:text-xl opacity-80 shrink-0">{s.icon || "📚"}</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!s.isSystem ? (
                        <>
                          <button onClick={() => handleEditMetadata(s, "subjects")} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all active:scale-90">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDeleteMetadata("subjects", s.id)} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-90">
                            <Trash2 size={14} />
                          </button>
                        </>
                      ) : (
                        <Settings2 size={12} className="text-muted-foreground/30" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Levels Management */}
            <div ref={levelsRef} className={cn(
              "bg-card border rounded-3xl md:rounded-[2.5rem] p-3.5 md:p-6 space-y-4 shadow-lg overflow-hidden transition-all duration-500",
              editingMetadata?.type === 'academic-levels' ? "border-primary ring-1 ring-primary/20" : "border-white/5"
            )}>
              <div className="flex items-center justify-between mb-2 md:mb-4 px-1">
                <div className="flex flex-col">
                  <h3 className="text-lg md:text-xl font-black flex items-center gap-2">
                    <GraduationCap className="text-purple-500" size={20} />
                    إدارة المراحل
                  </h3>
                  {editingMetadata?.type === 'academic-levels' && (
                    <span className="text-[10px] md:text-xs text-primary font-bold animate-pulse">وضع التعديل نشط...</span>
                  )}
                </div>
                {editingMetadata?.type === 'academic-levels' && (
                  <Button onClick={() => { setEditingMetadata(null); setNewItemName(""); }} variant="ghost" size="sm" className="text-red-500 h-8 text-xs bg-red-500/5 hover:bg-red-500/10">
                     <X size={14} className="ml-1" />
                     إلغاء التعديل
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Input 
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="اسم المرحلة..." 
                  className="h-11 md:h-12 bg-secondary border-none rounded-xl text-right flex-1 text-sm min-w-0" 
                />
                <Button onClick={() => handleAddOrEditMetadata("academic-levels")} disabled={submitting} className="h-11 md:h-12 px-4 md:px-6 rounded-xl bg-purple-600 font-bold text-sm shrink-0">
                  {editingMetadata?.type === 'academic-levels' ? 'حفظ' : 'إضافة'}
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 md:mt-4">
                {levels.map(l => (
                  <div key={l.id} className="flex items-center justify-between p-2.5 md:p-3 rounded-xl bg-secondary/50 group hover:bg-secondary transition-colors overflow-hidden">
                    <span className="font-bold text-sm md:text-base flex items-center gap-2 truncate">
                      {l.isSystem && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                      <span className="truncate">{l.name}</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!l.isSystem ? (
                        <>
                          <button onClick={() => handleEditMetadata(l, "academic-levels")} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all active:scale-90">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDeleteMetadata("academic-levels", l.id)} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-90">
                            <Trash2 size={14} />
                          </button>
                        </>
                      ) : (
                        <Settings2 size={12} className="text-muted-foreground/30" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Terms Management */}
            <div ref={termsRef} className={cn(
              "bg-card border rounded-3xl md:rounded-[2.5rem] p-3.5 md:p-6 space-y-4 shadow-lg overflow-hidden transition-all duration-500",
              editingMetadata?.type === 'terms' ? "border-primary ring-1 ring-primary/20" : "border-white/5"
            )}>
              <div className="flex items-center justify-between mb-2 md:mb-4 px-1">
                <div className="flex flex-col">
                  <h3 className="text-lg md:text-xl font-black flex items-center gap-2">
                    <Calendar className="text-orange-500" size={20} />
                    إدارة الفصول
                  </h3>
                  {editingMetadata?.type === 'terms' && (
                    <span className="text-[10px] md:text-xs text-primary font-bold animate-pulse">وضع التعديل نشط...</span>
                  )}
                </div>
                {editingMetadata?.type === 'terms' && (
                  <Button onClick={() => { setEditingMetadata(null); setNewItemName(""); }} variant="ghost" size="sm" className="text-red-500 h-8 text-xs bg-red-500/5 hover:bg-red-500/10">
                     <X size={14} className="ml-1" />
                     إلغاء التعديل
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Input 
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="اسم الفصل..." 
                  className="h-11 md:h-12 bg-secondary border-none rounded-xl text-right flex-1 text-sm min-w-0" 
                />
                <Button onClick={() => handleAddOrEditMetadata("terms")} disabled={submitting} className="h-11 md:h-12 px-4 md:px-6 rounded-xl bg-orange-600 font-bold text-sm shrink-0">
                  {editingMetadata?.type === 'terms' ? 'حفظ' : 'إضافة'}
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 md:mt-4">
                {terms.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-2.5 md:p-3 rounded-xl bg-secondary/50 group hover:bg-secondary transition-colors overflow-hidden">
                    <span className="font-bold text-sm md:text-base flex items-center gap-2 truncate">
                      {t.isSystem && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                      <span className="truncate">{t.name}</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!t.isSystem ? (
                        <>
                          <button onClick={() => handleEditMetadata(t, "terms")} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all active:scale-90">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDeleteMetadata("terms", t.id)} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-90">
                            <Trash2 size={14} />
                          </button>
                        </>
                      ) : (
                        <Settings2 size={12} className="text-muted-foreground/30" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-6 md:space-y-8 mt-0">
          <div className="grid gap-6">
            <div className="bg-card border border-white/5 rounded-3xl md:rounded-[2.5rem] p-6 md:p-8 space-y-6 text-center shadow-xl">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                <FileText size={32} md-size={40} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-black">تحميل قالب الأسئلة</h3>
                <p className="text-xs md:text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                  حمل ملف JSON الجاهز لتعبئة الأسئلة دفعة واحدة ثم رفعه للمنصة بسهولة.
                </p>
              </div>
              <Button onClick={downloadTemplate} variant="outline" className="w-full h-14 md:h-16 rounded-2xl border-2 border-primary/20 hover:bg-primary/5 gap-3 text-base md:text-lg font-black transition-all active:scale-[0.98]">
                <Download size={20} md-size={24} />
                تحميل القالب (JSON)
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-card border border-white/5 rounded-3xl p-5 md:p-6 space-y-4 shadow-md">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-green-500/10 rounded-xl md:rounded-2xl flex items-center justify-center text-green-500">
                  <Upload size={20} md-size={24} />
                </div>
                <h4 className="font-bold text-sm md:text-base">رفع أسئلة</h4>
                <p className="text-[9px] md:text-[10px] text-muted-foreground">استيراد الأسئلة من ملف JSON</p>
                <label className="block w-full">
                  <input type="file" className="hidden" accept=".json" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                      try {
                        const json = JSON.parse(event.target?.result as string);
                        if (!Array.isArray(json)) throw new Error("Invalid format");
                        setSubmitting(true);
                        let success = 0;
                        for (const q of json) {
                          const res = await fetch("/api/questions", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(q)
                          });
                          if (res.ok) success++;
                        }
                        toast.success(`تم استيراد ${success} سؤال`);
                        fetchAllData();
                      } catch (e) { toast.error("فشل الاستيراد"); }
                      finally { setSubmitting(false); }
                    };
                    reader.readAsText(file);
                  }} />
                  <div className="w-full py-2.5 md:py-3 bg-secondary rounded-xl text-center text-[10px] md:text-xs font-black cursor-pointer hover:bg-secondary/80 transition-colors">
                    اختر ملف
                  </div>
                </label>
              </div>

              <div className="bg-card border border-white/5 rounded-3xl p-5 md:p-6 space-y-4 shadow-md">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-500/10 rounded-xl md:rounded-2xl flex items-center justify-center text-blue-500">
                  <Download size={20} md-size={24} />
                </div>
                <h4 className="font-bold text-sm md:text-base">تصدير الكل</h4>
                <p className="text-[9px] md:text-[10px] text-muted-foreground">حفظ نسخة احتياطية من بنك الأسئلة</p>
                <Button onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(questions, null, 2));
                  const downloadAnchorNode = document.createElement('a');
                  downloadAnchorNode.setAttribute("href", dataStr);
                  downloadAnchorNode.setAttribute("download", `questions_backup_${new Date().toISOString().split('T')[0]}.json`);
                  document.body.appendChild(downloadAnchorNode);
                  downloadAnchorNode.click();
                  downloadAnchorNode.remove();
                }} variant="secondary" className="w-full py-2.5 md:py-3 h-auto bg-secondary rounded-xl text-[10px] md:text-xs font-black transition-all active:scale-[0.98]">
                  تصدير الآن
                </Button>
              </div>
            </div>

            <div className="bg-secondary/30 rounded-2xl md:rounded-[2rem] p-4 md:p-6 flex gap-3 md:gap-4 items-start border border-white/5 shadow-inner">
              <div className="p-2 bg-primary/20 rounded-lg text-primary">
                <Settings2 size={18} md-size={20} />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-xs md:text-sm">إعدادات متقدمة</p>
                <p className="text-[9px] md:text-[10px] text-muted-foreground">يمكنك قريباً ربط الأسئلة بملفات Excel و Google Sheets مباشرة.</p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
