"use client";

import { useState, useEffect } from "react";
// Fixed imports to resolve ReferenceError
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
  Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";

interface Question {
  id: number;
  text: string;
  subject: string;
  type: "mcq" | "tf";
  level: string;
  term: string;
  topic: string;
  options: string | null;
  correctAnswer: string;
  status: string;
}

export default function TeacherMode() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [questionType, setQuestionType] = useState<"mcq" | "tf">("mcq");
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("الرياضيات");
  const [level, setLevel] = useState("high");
  const [term, setTerm] = useState("term1");
  const [topic, setTopic] = useState("algebra");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [selectedCorrect, setSelectedCorrect] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async (query = "") => {
    try {
      setLoading(true);
      const res = await fetch(`/api/questions${query ? `?query=${query}` : ""}`);
      const data = await res.json();
      if (res.ok) {
        setQuestions(data);
      } else {
        toast.error("فشل في تحميل الأسئلة");
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    // Debounce search
    const timer = setTimeout(() => {
      fetchQuestions(e.target.value);
    }, 500);
    return () => clearTimeout(timer);
  };

  const handleAddQuestion = async () => {
    if (!text) return toast.error("يرجى كتابة نص السؤال");
    if (questionType === "mcq") {
      if (options.some(opt => !opt)) return toast.error("يرجى ملء جميع الخيارات");
      if (selectedCorrect === null) return toast.error("يرجى اختيار الإجابة الصحيحة");
    } else {
      if (selectedCorrect === null) return toast.error("يرجى اختيار الإجابة الصحيحة (صح أو خطأ)");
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
          subject,
          type: questionType,
          level,
          term,
          topic,
          options: questionType === "mcq" ? options : ["صح", "خطأ"],
          correctAnswer: selectedCorrect.toString(),
        }),
      });

      if (res.ok) {
        toast.success(editingId ? "تم تحديث السؤال بنجاح" : "تم إضافة السؤال بنجاح");
        resetForm();
        fetchQuestions();
      } else {
        toast.error(editingId ? "فشل في تحديث السؤال" : "فشل في إضافة السؤال");
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء العملية");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setText("");
    setOptions(["", "", "", ""]);
    setSelectedCorrect(null);
    setEditingId(null);
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("تم حذف السؤال");
        setQuestions(questions.filter(q => q.id !== id));
      } else {
        toast.error("فشل في حذف السؤال");
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleEdit = (q: Question) => {
    setEditingId(q.id);
    setText(q.text);
    setSubject(q.subject);
    setQuestionType(q.type);
    setLevel(q.level);
    setTerm(q.term);
    setTopic(q.topic);
    if (q.options) {
      const parsedOptions = JSON.parse(q.options);
      if (q.type === 'mcq') {
        setOptions(parsedOptions);
      }
    }
    setSelectedCorrect(parseInt(q.correctAnswer));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "questions_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast.success("تم تصدير الأسئلة بنجاح");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!Array.isArray(json)) throw new Error("Format invalid");

        setSubmitting(true);
        let successCount = 0;
        for (const q of json) {
          const res = await fetch("/api/questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: q.text,
              subject: q.subject,
              type: q.type,
              level: q.level,
              term: q.term,
              topic: q.topic,
              options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
              correctAnswer: q.correctAnswer,
            }),
          });
          if (res.ok) successCount++;
        }
        toast.success(`تم استيراد ${successCount} سؤال بنجاح`);
        fetchQuestions();
      } catch (error) {
        toast.error("فشل استيراد الملف. تأكد من صحة تنسيق JSON");
      } finally {
        setSubmitting(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 py-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white hover:bg-secondary/80 transition-colors">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl font-bold">نمط المعلم</h1>
        <div className="flex gap-2">
          <label className="cursor-pointer">
            <Input type="file" className="hidden" accept=".json" onChange={handleImport} />
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 gap-2" asChild>
              <span>
                <Plus size={18} />
                استيراد
              </span>
            </Button>
          </label>
          <Button onClick={handleExport} variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 gap-2">
            <Download size={18} />
            تصدير
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
            <ListFilter size={12} />
            تصنيف السؤال
          </label>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
              <SelectValue placeholder="المرحلة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">المرحلة الثانوية</SelectItem>
              <SelectItem value="mid">المرحلة المتوسطة</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="mt-6">
          <Select value={term} onValueChange={setTerm}>
            <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
              <SelectValue placeholder="الفصل الدراسي" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="term1">الفصل الأول</SelectItem>
              <SelectItem value="term2">الفصل الثاني</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
            <SelectValue placeholder="المادة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="الرياضيات">الرياضيات</SelectItem>
            <SelectItem value="العلوم">العلوم</SelectItem>
            <SelectItem value="اللغة العربية">اللغة العربية</SelectItem>
            <SelectItem value="الجغرافيا">الجغرافيا</SelectItem>
          </SelectContent>
        </Select>
        <Select value={topic} onValueChange={setTopic}>
          <SelectTrigger className="h-12 bg-secondary border-none rounded-xl">
            <SelectValue placeholder="الموضوع" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="algebra">مقدمة في الجبر</SelectItem>
            <SelectItem value="geometry">الهندسة</SelectItem>
            <SelectItem value="general">ثقافة عامة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Create Section */}
      <div className="space-y-4 bg-card/30 p-4 rounded-3xl border border-white/5">
        <div className="flex items-center gap-2 text-primary">
          <Plus size={18} />
          <span className="font-bold">إنشاء سؤال جديد</span>
        </div>

        <div className="bg-secondary/50 rounded-2xl p-1 flex">
          <button
            onClick={() => {
              setQuestionType("mcq");
              setSelectedCorrect(null);
            }}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2",
              questionType === "mcq" ? "bg-primary text-white shadow-lg" : "text-muted-foreground"
            )}
          >
            <div className="w-4 h-4 border-2 border-current rounded-sm" />
            اختيار من متعدد
          </button>
          <button
            onClick={() => {
              setQuestionType("tf");
              setSelectedCorrect(null);
            }}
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
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب نص السؤال هنا..." 
            className="min-h-[100px] bg-secondary border-none rounded-2xl p-4 resize-none focus-visible:ring-1 focus-visible:ring-primary/50"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold">خيارات الإجابة</label>
            <span className="text-[10px] text-muted-foreground">(اختر الإجابة الصحيحة)</span>
          </div>
          
          {questionType === "mcq" ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div 
                  key={i}
                  className={cn(
                    "flex items-center gap-3 p-2 pr-4 rounded-xl bg-secondary border transition-all",
                    selectedCorrect === i ? "border-primary/50 ring-1 ring-primary/50" : "border-transparent"
                  )}
                >
                  <Input 
                    value={options[i]}
                    onChange={(e) => handleOptionChange(i, e.target.value)}
                    placeholder={`الخيار ${i + 1}`}
                    className="bg-transparent border-none h-8 p-0 focus-visible:ring-0"
                  />
                  <button 
                    onClick={() => setSelectedCorrect(i)}
                    className="shrink-0"
                  >
                    {selectedCorrect === i ? (
                      <CheckCircle2 className="text-primary" size={24} />
                    ) : (
                      <Circle className="text-muted-foreground/30" size={24} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((i) => (
                <button
                  key={i}
                  onClick={() => setSelectedCorrect(i)}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2",
                    selectedCorrect === i ? "bg-primary/10 border-primary text-primary" : "bg-secondary border-transparent text-muted-foreground"
                  )}
                >
                  {i === 0 ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  <span className="font-bold">{i === 0 ? "صح" : "خطأ"}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <Button 
          onClick={handleAddQuestion}
          disabled={submitting}
          className="w-full h-14 rounded-2xl bg-primary text-lg font-bold shadow-lg shadow-primary/20 gap-2 mt-4"
        >
          {submitting ? <Loader2 className="animate-spin" /> : <Plus size={24} />}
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
          <span className="text-xs text-muted-foreground">{questions.length} سؤال</span>
        </div>

        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input 
            value={searchQuery}
            onChange={handleSearch}
            placeholder="بحث في الأسئلة..." 
            className="pr-12 bg-secondary border-none h-12 rounded-xl" 
          />
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-2">
              <Loader2 className="animate-spin" />
              <span>جاري تحميل الأسئلة...</span>
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">لا توجد أسئلة مضافة بعد</div>
          ) : (
            questions.map((q) => (
              <div key={q.id} className="bg-card border border-white/5 rounded-2xl p-4 space-y-4 hover:border-primary/20 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => handleDelete(q.id)}
                      className="text-muted-foreground hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleEdit(q)}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                  </div>
                  <div className="flex-1 text-right">
                     <p className="text-sm font-medium leading-relaxed">{q.text}</p>
                  </div>
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                    q.status === 'error' ? "bg-red-500/10 text-red-500" : "bg-primary/10 text-primary"
                  )}>
                    {q.type === 'mcq' ? '؟' : <CheckCircle2 size={20} />}
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <span className="px-3 py-1 rounded-lg bg-secondary text-[10px] font-bold text-muted-foreground">{q.subject}</span>
                  <span className="px-3 py-1 rounded-lg bg-secondary text-[10px] font-bold text-muted-foreground">
                    {q.type === 'mcq' ? 'اختيار من متعدد' : 'صح أو خطأ'}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-primary/10 text-[10px] font-bold text-primary">
                    {q.level === 'high' ? 'ثانوي' : 'متوسط'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
