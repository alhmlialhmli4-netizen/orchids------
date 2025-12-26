"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Users, 
  Zap, 
  Trophy, 
  ShieldAlert, 
  Handshake, 
  ChevronRight, 
  Wifi, 
  WifiOff,
  Copy,
  QrCode,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Timer,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { toast } from "sonner";
import Peer from "peerjs";
import { QRCodeSVG } from "qrcode.react";
import { cn, copyToClipboard } from "@/lib/utils";

type Mode = "duel" | "speed" | "coop" | "king" | "deathmatch";

function MultiplayerContent() {
  const searchParams = useSearchParams();
  const [peerId, setPeerId] = useState("");
  const [peer, setPeer] = useState<Peer | null>(null);
  const [targetId, setTargetId] = useState("");
  const [connection, setConnection] = useState<any>(null);
  const [gameState, setGameState] = useState<"lobby" | "hosting" | "joining" | "playing" | "finished">("lobby");
  const [selectedMode, setSelectedMode] = useState<Mode>("duel");
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [score, setScore] = useState({ me: 0, opponent: 0 });
  const [opponentName, setOpponentName] = useState("المنافس");
  const [timeLeft, setTimeLeft] = useState(10);
  const [myAnswer, setMyAnswer] = useState<string | null>(null);
  const [opponentAnswer, setOpponentAnswer] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const questionsRef = useRef<any[]>([]);

  const fetchQuestions = async () => {
    try {
      const res = await fetch("/api/questions");
      const data = await res.json();
      const fetchedQuestions = Array.isArray(data) ? data : [];
      setQuestions(fetchedQuestions);
      questionsRef.current = fetchedQuestions;
    } catch (error) {
      console.error("Error fetching questions:", error);
    }
  };

  const nextRound = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < questionsRef.current.length) {
      setCurrentQuestionIndex(nextIndex);
      setCurrentQuestion(questionsRef.current[nextIndex]);
      setMyAnswer(null);
      setOpponentAnswer(null);
      setIsRevealed(false);
      setTimeLeft(10);
    } else {
      setGameState("finished");
    }
  };

  const revealResults = () => {
    if (isRevealed) return;
    setIsRevealed(true);

    // Scoring logic as per user request: "If someone doesn't answer, points go to the other"
    let myPoints = 0;
    let opponentPoints = 0;

    const isMyAnswerCorrect = myAnswer === currentQuestion?.correctAnswer;
    const isOpponentAnswerCorrect = opponentAnswer === currentQuestion?.correctAnswer;

    if (isMyAnswerCorrect) myPoints += 10;
    if (isOpponentAnswerCorrect) opponentPoints += 10;

    // "The one who didn't answer, points go to the other person"
    if (!myAnswer && opponentAnswer) opponentPoints += 10;
    if (!opponentAnswer && myAnswer) myPoints += 10;

    setScore(prev => ({
      me: prev.me + myPoints,
      opponent: prev.opponent + opponentPoints
    }));

    setTimeout(nextRound, 3000);
  };

  const setupConnection = (conn: any) => {
    conn.on("data", (data: any) => {
      console.log("Received data:", data.type);
      if (data.type === "init_game") {
        setQuestions(data.questions);
        questionsRef.current = data.questions;
        setCurrentQuestion(data.questions[0]);
        setCurrentQuestionIndex(0);
        setSelectedMode(data.mode);
        setGameState("playing");
        setTimeLeft(10);
      } else if (data.type === "player_answer") {
        setOpponentAnswer(data.answer);
      }
    });

    conn.on("close", () => {
      toast.error("انقطع الاتصال بالمنافس");
      setGameState("lobby");
    });
  };

  useEffect(() => {
    if (gameState === "playing" && !isRevealed) {
      if (myAnswer && opponentAnswer) {
        revealResults();
        return;
      }

      if (timeLeft <= 0) {
        revealResults();
        return;
      }

      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeLeft, myAnswer, opponentAnswer, gameState, isRevealed]);

  useEffect(() => {
    fetchQuestions();

    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newPeer = new Peer(roomCode);
    
    newPeer.on("open", (id) => {
      setPeerId(id);
      setPeer(newPeer);
    });

    newPeer.on("error", (err: any) => {
      console.error("PeerJS error:", err);
      if (err.type === "unavailable-id") {
        const fallbackId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const fallbackPeer = new Peer(fallbackId);
        fallbackPeer.on("open", (id) => {
          setPeerId(id);
          setPeer(fallbackPeer);
        });
      } else if (err.type === "peer-unavailable") {
        toast.error("عذراً، هذا الرمز غير موجود أو اللاعب غير متصل.");
      } else {
        toast.error("خطأ في الاتصال: " + err.message);
      }
    });

    newPeer.on("connection", (conn) => {
      setConnection(conn);
      setupConnection(conn);
      
      conn.on("open", () => {
        toast.success("تم اتصال اللاعب الآخر!");
        // Ensure questions are loaded before starting
        const startPlay = () => {
          if (questionsRef.current.length > 0) {
            conn.send({ 
              type: "init_game", 
              questions: questionsRef.current, 
              mode: selectedMode 
            });
            setCurrentQuestion(questionsRef.current[0]);
            setCurrentQuestionIndex(0);
            setGameState("playing");
          } else {
            toast.info("جاري تجهيز الأسئلة...");
            setTimeout(startPlay, 1000);
          }
        };
        startPlay();
      });
    });

    return () => {
      if (newPeer) newPeer.destroy();
    };
  }, []);

  const handleCopyCode = async () => {
    const success = await copyToClipboard(peerId);
    if (success) {
      toast.success("تم نسخ الرمز!");
    } else {
      toast.info(`الرمز هو: ${peerId}`);
    }
  };

  const connectToPeer = () => {
    if (!peer || !targetId) return;
    const conn = peer.connect(targetId.toUpperCase());
    setConnection(conn);
    setupConnection(conn);
    conn.on("open", () => {
      setGameState("playing");
      toast.success("تم الاتصال بنجاح!");
    });
  };

  const modes = [
    { id: "duel", name: "المبارزة", icon: <Users />, desc: "١ ضد ١: من يحصل على نقاط أكثر يفوز", color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "speed", name: "تحدي السرعة", icon: <Zap />, desc: "السرعة هي كل شيء: نقاط أكثر للإجابة الأسرع", color: "text-orange-500", bg: "bg-orange-500/10" },
    { id: "coop", name: "التعاون", icon: <Handshake />, desc: "فريق واحد: اجمعوا النقاط معاً للوصول للهدف", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { id: "king", name: "ملك التلة", icon: <Trophy />, desc: "حافظ على الصدارة لأطول فترة ممكنة", color: "text-purple-500", bg: "bg-purple-500/10" },
    { id: "deathmatch", name: "المباراة القاتلة", icon: <ShieldAlert />, desc: "الخطأ يعني خسارة 'الأرواح': آخر من يبقى يفوز", color: "text-red-500", bg: "bg-red-500/10" },
  ];

  const handleAnswer = (answer: string) => {
    if (myAnswer || isRevealed) return; // Prevent multiple choices or answering after reveal
    
    setMyAnswer(answer);
    
    if (connection) {
      connection.send({ type: "player_answer", answer: answer });
    }

    const isCorrect = answer === currentQuestion?.correctAnswer;
    if (isCorrect) {
      toast.success("إجابة صحيحة!");
    } else {
      toast.error("إجابة خاطئة!");
    }
  };

  if (gameState === "lobby") {
    return (
      <div className="space-y-8 py-4 pb-32" dir="rtl">
        <div className="flex items-center justify-between">
          <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
            <ChevronRight size={24} />
          </Link>
          <h1 className="text-xl font-bold">اللعب الجماعي</h1>
          <div className="w-10 h-10" />
        </div>

        <div className="bg-card rounded-[2.5rem] p-8 border border-white/5 text-center space-y-6">
          <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto">
            <Wifi className="text-primary" size={40} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black">شبكة محلية مباشرة</h2>
            <p className="text-sm text-muted-foreground">العب مع أصدقائك على نفس الشبكة بدون تقطيع</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Button 
              onClick={() => setGameState("hosting")}
              className="h-16 rounded-2xl bg-primary text-lg font-bold"
            >
              إنشاء غرفة
            </Button>
            <Button 
              onClick={() => setGameState("joining")}
              variant="secondary"
              className="h-16 rounded-2xl text-lg font-bold"
            >
              انضمام لغرفة
            </Button>
          </div>
        </div>

        <section className="space-y-4">
          <h3 className="font-black text-xl text-right">اختر وضع اللعب</h3>
          <div className="grid gap-3">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setSelectedMode(mode.id as Mode)}
                className={cn(
                  "p-6 rounded-3xl border-2 transition-all text-right flex items-center justify-between group",
                  selectedMode === mode.id ? "border-primary bg-primary/5 shadow-xl shadow-primary/5" : "border-transparent bg-card hover:border-white/10"
                )}
              >
                <div className="flex-1">
                  <h4 className="font-bold text-lg">{mode.name}</h4>
                  <p className="text-xs text-muted-foreground">{mode.desc}</p>
                </div>
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ml-4", mode.bg, mode.color)}>
                  {mode.icon}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (gameState === "hosting") {
    return (
      <div className="space-y-8 py-4 text-center" dir="rtl">
        <div className="flex items-center justify-between">
          <button onClick={() => setGameState("lobby")} className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
            <ChevronRight size={24} />
          </button>
          <h1 className="text-xl font-bold">انتظار اللاعبين...</h1>
          <div className="w-10 h-10" />
        </div>

        <div className="bg-card rounded-[2.5rem] p-10 border border-white/5 space-y-8">
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-2xl relative">
              <p className="text-[10px] font-bold text-muted-foreground mb-2">رمز الغرفة</p>
              <p className="text-2xl font-black tracking-widest text-primary tabular-nums">{peerId}</p>
              <button 
                onClick={handleCopyCode}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
              >
                <Copy size={18} />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">شارك هذا الرمز مع صديقك للانضمام</p>
          </div>

          <div className="flex justify-center p-6 bg-white rounded-3xl">
            <QRCodeSVG value={peerId} size={200} />
          </div>

          <div className="flex items-center justify-center gap-3 text-primary animate-pulse font-bold">
            <Loader2 className="animate-spin" size={20} />
            جاري البحث عن منافس...
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "joining") {
    return (
      <div className="space-y-8 py-4 text-center" dir="rtl">
        <div className="flex items-center justify-between">
          <button onClick={() => setGameState("lobby")} className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
            <ChevronRight size={24} />
          </button>
          <h1 className="text-xl font-bold">انضمام لمنافس</h1>
          <div className="w-10 h-10" />
        </div>

        <div className="bg-card rounded-[2.5rem] p-10 border border-white/5 space-y-8">
          <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto">
            <QrCode className="text-primary" size={40} />
          </div>
          
          <div className="space-y-4 text-right">
            <p className="font-bold text-sm mr-2 text-right">أدخل رمز الغرفة</p>
            <Input 
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              placeholder="مثلاً: A1B2C3"
              className="h-16 bg-secondary border-none rounded-2xl text-center text-2xl font-black uppercase tracking-widest"
            />
          </div>

          <Button 
            onClick={connectToPeer}
            disabled={!targetId}
            className="w-full h-16 rounded-2xl bg-primary text-xl font-black"
          >
            اتصال الآن
          </Button>
          
          <div className="flex items-center gap-2 justify-center text-muted-foreground text-sm font-bold">
            <WifiOff size={16} />
            تأكد من أنك على نفس الشبكة
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "playing") {
    const options = currentQuestion?.options ? (typeof currentQuestion.options === 'string' ? JSON.parse(currentQuestion.options) : currentQuestion.options) : [];

    return (
      <div className="space-y-8 py-4" dir="rtl">
        <div className="flex items-center justify-between bg-card p-4 rounded-[2rem] border border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          
          <div className="text-center">
             <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-2xl mb-2 mx-auto">👤</div>
             <p className="text-xs font-bold truncate w-20">أنت</p>
             <p className="text-2xl font-black text-primary">{score.me}</p>
             {myAnswer && !isRevealed && <Badge variant="secondary" className="mt-1 text-[8px] animate-pulse">تمت الإجابة</Badge>}
          </div>

          <div className="flex flex-col items-center gap-2">
            <Badge variant="outline" className="rounded-full px-4 py-1 border-primary/20 bg-primary/10 text-primary font-black uppercase tracking-widest text-[10px]">
              {modes.find((m: any) => m.id === selectedMode)?.name}
            </Badge>
            <div className="text-3xl font-black italic opacity-20">VS</div>
            <div className={cn(
              "flex items-center gap-2 font-bold transition-colors",
              timeLeft <= 3 ? "text-red-500 animate-bounce" : "text-orange-500"
            )}>
              <Timer size={18} />
              <span className="text-xl tabular-nums">{timeLeft}ث</span>
            </div>
          </div>

          <div className="text-center">
             <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-2xl mb-2 mx-auto">👽</div>
             <p className="text-xs font-bold truncate w-20">{opponentName}</p>
             <p className="text-2xl font-black text-red-500">{score.opponent}</p>
             {opponentAnswer && !isRevealed && <Badge variant="secondary" className="mt-1 text-[8px] animate-pulse">تمت الإجابة</Badge>}
          </div>
        </div>

        <div className="bg-card rounded-[2.5rem] p-8 border border-white/5 space-y-8 min-h-[400px] flex flex-col justify-center text-center relative overflow-hidden">
          {isRevealed && (
            <div className="absolute top-4 left-0 right-0 flex justify-center">
               <Badge className="bg-primary text-white px-6 py-2 rounded-full text-lg animate-in fade-in zoom-in">
                 {myAnswer === currentQuestion?.correctAnswer ? "أحسنت! +10" : "حظاً أوفر"}
               </Badge>
            </div>
          )}

          <h2 className="text-2xl font-black leading-tight mt-4">{currentQuestion?.text || "جاري تحميل السؤال..."}</h2>
          
          <div className="grid gap-4 mt-8">
            {options.map((option: string, i: number) => {
              const isCorrect = option === currentQuestion?.correctAnswer;
              const isSelected = option === myAnswer;
              const isOpponentSelected = option === opponentAnswer;
              
              let variant: "secondary" | "default" | "outline" = "secondary";
              let className = "h-16 rounded-2xl text-lg font-bold transition-all relative overflow-hidden";
              
              if (isRevealed) {
                if (isCorrect) {
                  className += " bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600";
                } else if (isSelected) {
                  className += " bg-red-500 text-white border-red-500 hover:bg-red-600";
                }
              } else if (isSelected) {
                className += " ring-4 ring-primary bg-primary/10 text-primary";
              }

              return (
                <Button 
                  key={i}
                  onClick={() => handleAnswer(option)} 
                  variant={variant} 
                  disabled={!!myAnswer || isRevealed}
                  className={className}
                >
                  <span className="relative z-10">{option}</span>
                  {isRevealed && isOpponentSelected && (
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/20 rounded-full p-1">
                      <span className="text-[10px]">👽</span>
                    </div>
                  )}
                </Button>
              );
            })}
          </div>

          {myAnswer && !opponentAnswer && !isRevealed && (
            <p className="text-sm text-muted-foreground animate-pulse mt-4">بانتظار المنافس للإجابة...</p>
          )}
        </div>
      </div>
    );
  }

  if (gameState === "finished") {
    const win = score.me > score.opponent;
    const tie = score.me === score.opponent;

    return (
      <div className="space-y-8 py-12 text-center" dir="rtl">
        <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-6xl">
          {win ? "🏆" : tie ? "🤝" : "💔"}
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black">{win ? "فوز مستحق!" : tie ? "تعادل عادل" : "هارد لك!"}</h1>
          <p className="text-muted-foreground">{win ? "لقد سحقت منافسك بالمعرفة" : "كانت مواجهة قوية جداً"}</p>
        </div>
        
        <div className="bg-card p-8 rounded-[2.5rem] border border-white/5 grid grid-cols-2 gap-8 max-w-sm mx-auto">
          <div className="text-center">
            <p className="text-sm font-bold text-muted-foreground mb-1">نقاطك</p>
            <p className="text-4xl font-black text-primary">{score.me}</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-muted-foreground mb-1">المنافس</p>
            <p className="text-4xl font-black text-red-500">{score.opponent}</p>
          </div>
        </div>

        <Link href="/">
          <Button className="h-16 px-12 rounded-2xl text-xl font-black mt-8">العودة للرئيسية</Button>
        </Link>
      </div>
    );
  }

  return null;
}

export default function MultiplayerPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin text-primary" size={48} /></div>}>
      <MultiplayerContent />
    </Suspense>
  );
}
