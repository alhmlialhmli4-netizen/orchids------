"use client";

import { useState, useEffect } from "react";
import { X, Timer, Flame, ArrowLeft, CheckCircle2, Loader2, Trophy, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function QuizPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [answers, setAnswers] = useState<any[]>([]);
    const [userPurchases, setUserPurchases] = useState<any[]>([]);
    const [isTimeFrozen, setIsTimeFrozen] = useState(false);
  
    useEffect(() => {
      fetchQuestions();
      fetchPurchases();
    }, []);
  
    const fetchPurchases = async () => {
      try {
        const res = await fetch("/api/purchases");
        const data = await res.json();
        if (Array.isArray(data)) setUserPurchases(data);
      } catch (err) {
        console.error("Failed to fetch purchases:", err);
      }
    };

    const fetchQuestions = async () => {
    try {
      const res = await fetch("/api/questions");
      const data = await res.json();
      if (res.ok && data.length > 0) {
        // Shuffle and take 10
        const shuffled = [...data].sort(() => 0.5 - Math.random()).slice(0, 10);
        setQuestions(shuffled);
      } else if (data.length === 0) {
        toast.error("لا توجد أسئلة في قاعدة البيانات. يرجى إضافتها من نمط المعلم.");
      }
    } catch (err) {
      toast.error("فشل في تحميل الأسئلة");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
      if (timeLeft > 0 && !quizFinished && !loading && questions.length > 0 && !isTimeFrozen) {
        const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
        return () => clearInterval(timer);
      } else if (timeLeft === 0 && !quizFinished) {
        handleNext();
      }
    }, [timeLeft, quizFinished, loading, questions, isTimeFrozen]);

    const useFreezeTime = async () => {
      const freezeBoost = userPurchases.find(p => p.itemName === "تجميد الوقت");
      if (!freezeBoost) {
        toast.error("ليس لديك تعزيز تجميد الوقت!");
        return;
      }

      try {
        setIsTimeFrozen(true);
        // Remove from DB
        await fetch(`/api/purchases/${freezeBoost.id}`, { method: "DELETE" });
        // Update local state
        setUserPurchases(prev => prev.filter(p => p.id !== freezeBoost.id));
        toast.success("تم تجميد الوقت لمدة ١٠ ثوانٍ!");
        
        setTimeout(() => {
          setIsTimeFrozen(false);
          toast.info("انتهى تجميد الوقت!");
        }, 10000);
      } catch (err) {
        console.error("Failed to use boost:", err);
      }
    };
  
    const handleNext = async () => {
    const currentQuestion = questions[currentIdx];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;
    
    const newAnswers = [...answers, { 
      questionId: currentQuestion.id, 
      selected: selectedOption, 
      correct: isCorrect 
    }];
    setAnswers(newAnswers);

    if (isCorrect) setScore(prev => prev + 1);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setTimeLeft(30);
    } else {
      finishQuiz(newAnswers);
    }
  };

  const finishQuiz = async (finalAnswers: any[]) => {
    setQuizFinished(true);
    setSubmitting(true);
    const finalScore = finalAnswers.filter(a => a.correct).length;
    const scorePercentage = Math.round((finalScore / questions.length) * 100);
    const pointsEarned = finalScore * 10;

    try {
      await fetch("/api/quiz-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: questions[0].subject,
          score: scorePercentage,
          totalQuestions: questions.length,
          pointsEarned,
          type: scorePercentage >= 50 ? 'win' : 'loss',
          icon: '📝'
        })
      });
      toast.success(`تم إنهاء الاختبار! حصلت على ${pointsEarned} نقطة`);
    } catch (err) {
      console.error("Failed to save quiz result:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
      <Loader2 className="w-12 h-12 animate-spin text-primary" />
      <p className="text-xl font-bold">جاري تجهيز الأسئلة...</p>
    </div>
  );

  if (questions.length === 0) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center gap-6 bg-background">
      <AlertTriangle className="w-20 h-20 text-orange-500" />
      <h2 className="text-2xl font-black">لا توجد أسئلة متوفرة</h2>
      <p className="text-muted-foreground">يجب إضافة أسئلة من خلال نمط المعلم أولاً لتبدأ التحدي.</p>
      <Link href="/teacher">
        <Button className="rounded-2xl px-8 h-14 text-lg font-bold">انتقل لنمط المعلم</Button>
      </Link>
    </div>
  );

  if (quizFinished) return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8 bg-background"
    >
      <div className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center">
        <Trophy size={64} className="text-primary" />
      </div>
      <div className="space-y-2">
        <h2 className="text-4xl font-black">انتهى الاختبار!</h2>
        <p className="text-xl text-muted-foreground">نتيجة الاختبار: {Math.round((score / questions.length) * 100)}%</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        <div className="bg-card p-4 rounded-3xl border border-white/5">
          <p className="text-3xl font-black text-primary">{score}/{questions.length}</p>
          <p className="text-xs font-bold text-muted-foreground">الإجابات الصحيحة</p>
        </div>
        <div className="bg-card p-4 rounded-3xl border border-white/5">
          <p className="text-3xl font-black text-orange-500">+{score * 10}</p>
          <p className="text-xs font-bold text-muted-foreground">نقاط مكتسبة</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        <Link href="/reports">
          <Button className="w-full h-14 rounded-2xl text-lg font-bold">عرض التقارير</Button>
        </Link>
        <Link href="/">
          <Button variant="secondary" className="w-full h-14 rounded-2xl text-lg font-bold">العودة للرئيسية</Button>
        </Link>
      </div>
    </motion.div>
  );

  const currentQuestion = questions[currentIdx];
  const options = currentQuestion.type === 'mcq' 
    ? JSON.parse(currentQuestion.options).map((opt: string, i: number) => ({ id: i.toString(), text: opt, letter: ['أ', 'ب', 'ج', 'د'][i] }))
    : [{ id: "0", text: "صح", letter: "✓" }, { id: "1", text: "خطأ", letter: "✗" }];

  return (
    <div className="min-h-screen bg-background text-foreground p-6 flex flex-col">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 text-orange-500 border border-orange-500/20">
            <Flame size={16} fill="currentColor" />
            <span className="text-xs font-black tracking-tighter">{score}</span>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{currentQuestion.subject} • المستوى {currentQuestion.level === 'high' ? '3' : '2'}</p>
            <h2 className="text-xl font-black">{currentQuestion.topic}</h2>
          </div>
          <Link href="/">
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary/50 text-muted-foreground hover:text-white transition-colors">
              <X size={20} />
            </button>
          </Link>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-primary font-black text-sm">+{score * 10} pts</span>
            <span className="text-xs text-muted-foreground font-bold">السؤال {currentIdx + 1}/{questions.length}</span>
          </div>
          <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-2 bg-secondary" />
        </div>
      </div>

      {/* Timer */}
      <div className="flex justify-center mt-8">
        <div className={cn(
          "px-6 py-2 rounded-2xl border flex items-center gap-3 transition-colors",
          timeLeft < 10 ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-secondary/50 border-white/5"
        )}>
          <Timer size={20} className={timeLeft < 10 ? "animate-pulse" : "text-primary"} />
          <span className="text-xl font-black tabular-nums">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
        </div>
      </div>

        {/* Question Content */}
        <div className="flex-1 flex flex-col mt-8 space-y-6">
          {currentQuestion.imageUrl && (
            <div className="w-full aspect-video rounded-3xl overflow-hidden border-2 border-white/5 bg-secondary/30 mb-4 shadow-inner">
              <img src={currentQuestion.imageUrl} alt="Question" className="w-full h-full object-contain" />
            </div>
          )}
          <h3 className="text-2xl font-black text-center leading-tight min-h-[80px]">
            {currentQuestion.text}
          </h3>

          <div className="grid gap-3 pt-4">
            {options.map((opt: any) => (
              <button
                key={opt.id}
                onClick={() => setSelectedOption(opt.id)}
                className={cn(
                  "group relative flex items-center justify-between p-4 rounded-[2rem] border-2 transition-all h-20",
                  selectedOption === opt.id 
                    ? "border-primary bg-primary/5 shadow-2xl shadow-primary/10" 
                    : "border-transparent bg-secondary/50 hover:bg-secondary"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                    selectedOption === opt.id ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                  )}>
                    {opt.letter}
                  </div>
                  <span className={cn(
                    "text-lg font-bold transition-all text-right",
                    selectedOption === opt.id ? "text-primary" : "text-foreground"
                  )}>
                    {opt.text}
                  </span>
                </div>
                
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                  selectedOption === opt.id ? "border-primary bg-primary" : "border-muted-foreground/20"
                )}>
                  {selectedOption === opt.id && <CheckCircle2 size={14} className="text-white" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Boosts UI */}
        {userPurchases.length > 0 && (
          <div className="flex items-center gap-3 py-4 overflow-x-auto no-scrollbar">
            <span className="text-xs font-black text-muted-foreground shrink-0">تعزيزاتك:</span>
            {userPurchases.filter(p => p.itemName === "تجميد الوقت").map((p) => (
              <Button
                key={p.id}
                onClick={useFreezeTime}
                variant="outline"
                className={cn(
                  "h-10 rounded-full border-blue-500/30 bg-blue-500/5 text-blue-500 gap-2 shrink-0",
                  isTimeFrozen && "animate-pulse border-blue-500"
                )}
              >
                <Timer size={16} />
                تجميد الوقت
              </Button>
            ))}
            {/* Add more boosts here as needed */}
          </div>
        )}

        {/* Action */}
        <div className="pt-4 pb-8">
        <Button 
          onClick={handleNext}
          disabled={!selectedOption || submitting}
          className="w-full h-16 rounded-[2.5rem] bg-primary text-xl font-black shadow-2xl shadow-primary/20 gap-3 group"
        >
          <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          تأكيد الإجابة
        </Button>
      </div>
    </div>
  );
}
