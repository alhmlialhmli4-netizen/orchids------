"use client";

import { useState, useEffect, useRef } from "react";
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
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { toast } from "sonner";
import Peer from "peerjs";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";

type Mode = "duel" | "speed" | "coop" | "king" | "deathmatch";

export default function MultiplayerPage() {
  const [peer, setPeer] = useState<Peer | null>(null);
  const [peerId, setPeerId] = useState<string>("");
  const [targetId, setTargetId] = useState<string>("");
  const [connection, setConnection] = useState<any>(null);
  const [gameState, setGameState] = useState<"lobby" | "hosting" | "joining" | "playing" | "finished">("lobby");
  const [selectedMode, setSelectedMode] = useState<Mode>("duel");
  const [score, setScore] = useState({ me: 0, opponent: 0 });
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [showQR, setShowQR] = useState(false);
  const [opponentName, setOpponentName] = useState("المنافس");

  useEffect(() => {
    const shortId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newPeer = new Peer(shortId);
    
    newPeer.on("open", (id) => {
      setPeerId(id);
      setPeer(newPeer);
    });

    newPeer.on("connection", (conn) => {
      setConnection(conn);
      setGameState("playing");
      toast.success("تم اتصال اللاعب الآخر!");
      setupConnection(conn);
    });

    newPeer.on("error", (err) => {
      console.error("Peer Error:", err);
      if (err.type === "unavailable-id") {
        // Retry with a different ID if collision occurs
        const anotherId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const retryPeer = new Peer(anotherId);
        setPeer(retryPeer);
      } else {
        toast.error("خطأ في الاتصال: " + err.type);
      }
    });

    return () => {
      newPeer.destroy();
    };
  }, []);

  const copyToClipboard = (text: string) => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text)
          .then(() => toast.success("تم نسخ الرمز!"))
          .catch(() => {
             // If direct write fails (e.g. iframe permissions)
             const textArea = document.createElement("textarea");
             textArea.value = text;
             document.body.appendChild(textArea);
             textArea.select();
             try {
               document.execCommand('copy');
               toast.success("تم نسخ الرمز!");
             } catch (err) {
               toast.info(`الرمز هو: ${text}`);
             }
             document.body.removeChild(textArea);
          });
      } else {
        toast.info(`الرمز هو: ${text}`);
      }
    } catch (e) {
      toast.info(`الرمز هو: ${text}`);
    }
  };

  const setupConnection = (conn: any) => {
    conn.on("data", (data: any) => {
      if (data.type === "question") {
        setCurrentQuestion(data.question);
        setGameState("playing");
      } else if (data.type === "score_update") {
        setScore(prev => ({ ...prev, opponent: data.score }));
      } else if (data.type === "mode_select") {
        setSelectedMode(data.mode);
      }
    });
  };

  const connectToPeer = () => {
    if (!peer || !targetId) return;
    const conn = peer.connect(targetId);
    setConnection(conn);
    setupConnection(conn);
    conn.on("open", () => {
      setGameState("playing");
      toast.success("تم الاتصال بنجاح!");
      conn.send({ type: "mode_select", mode: selectedMode });
    });
  };

  const modes = [
    { id: "duel", name: "المبارزة", icon: <Users />, desc: "١ ضد ١: من يحصل على نقاط أكثر يفوز", color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "speed", name: "تحدي السرعة", icon: <Zap />, desc: "السرعة هي كل شيء: نقاط أكثر للإجابة الأسرع", color: "text-orange-500", bg: "bg-orange-500/10" },
    { id: "coop", name: "التعاون", icon: <Handshake />, desc: "فريق واحد: اجمعوا النقاط معاً للوصول للهدف", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { id: "king", name: "ملك التلة", icon: <Trophy />, desc: "حافظ على الصدارة لأطول فترة ممكنة", color: "text-purple-500", bg: "bg-purple-500/10" },
    { id: "deathmatch", name: "المباراة القاتلة", icon: <ShieldAlert />, desc: "الخطأ يعني خسارة 'الأرواح': آخر من يبقى يفوز", color: "text-red-500", bg: "bg-red-500/10" },
  ];

  const handleAnswer = (correct: boolean) => {
    const points = correct ? 10 : 0;
    const newScore = score.me + points;
    setScore(prev => ({ ...prev, me: newScore }));
    if (connection) {
      connection.send({ type: "score_update", score: newScore });
    }
    // Logic for next question...
  };

  if (gameState === "lobby") {
    return (
      <div className="space-y-8 py-4 pb-32">
        <div className="flex items-center justify-between">
          <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
            <ChevronRight size={24} />
          </Link>
          <h1 className="text-xl font-bold">اللعب الجماعي (WebRTC)</h1>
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
              className="h-16 rounded-2xl bg-primary text-lg font-bold gap-2"
            >
              إنشاء غرفة
            </Button>
            <Button 
              onClick={() => setGameState("joining")}
              variant="secondary"
              className="h-16 rounded-2xl text-lg font-bold gap-2"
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
      <div className="space-y-8 py-4 text-center">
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
      <div className="space-y-8 py-4 text-center">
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
              <label className="font-bold text-sm mr-2">أدخل رمز الغرفة</label>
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
    return (
      <div className="space-y-8 py-4">
        {/* Battle Header */}
        <div className="flex items-center justify-between bg-card p-4 rounded-[2rem] border border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          
          <div className="text-center">
             <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-2xl mb-2 mx-auto">👤</div>
             <p className="text-xs font-bold truncate w-20">أنت</p>
             <p className="text-2xl font-black text-primary">{score.me}</p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Badge variant="outline" className="rounded-full px-4 py-1 border-primary/20 bg-primary/10 text-primary font-black uppercase tracking-widest text-[10px]">
              {modes.find(m => m.id === selectedMode)?.name}
            </Badge>
            <div className="text-3xl font-black italic opacity-20">VS</div>
            <div className="flex items-center gap-2 text-orange-500 font-bold">
              <Timer size={18} className="animate-pulse" />
              <span>01:45</span>
            </div>
          </div>

          <div className="text-center">
             <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-2xl mb-2 mx-auto">👽</div>
             <p className="text-xs font-bold truncate w-20">{opponentName}</p>
             <p className="text-2xl font-black text-red-500">{score.opponent}</p>
          </div>
        </div>

        {/* Question Area */}
        <div className="bg-card rounded-[2.5rem] p-8 border border-white/5 space-y-8 min-h-[400px] flex flex-col justify-center text-center">
          <h2 className="text-2xl font-black leading-tight">ما هي عاصمة الدولة العثمانية قبل فتح القسطنطينية؟</h2>
          
          <div className="grid gap-4 mt-8">
            <Button onClick={() => handleAnswer(false)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold hover:bg-red-500/10 hover:border-red-500/20 transition-all">بورصة</Button>
            <Button onClick={() => handleAnswer(true)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold border-2 border-primary/20 bg-primary/5">أدرنة</Button>
            <Button onClick={() => handleAnswer(false)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold">قونية</Button>
            <Button onClick={() => handleAnswer(false)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold">أنقرة</Button>
          </div>
        </div>

        {/* Action Logs */}
        <div className="bg-secondary/30 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
             <CheckCircle2 size={14} className="text-emerald-500" />
             أجبت بشكل صحيح!
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-red-500">
             المنافس أخطأ في الإجابة
             <XCircle size={14} />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
"use client";

import { useState, useEffect, useRef } from "react";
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
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { toast } from "sonner";
import Peer from "peerjs";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";

type Mode = "duel" | "speed" | "coop" | "king" | "deathmatch";

export default function MultiplayerPage() {
  const [peer, setPeer] = useState<Peer | null>(null);
  const [peerId, setPeerId] = useState<string>("");
  const [targetId, setTargetId] = useState<string>("");
  const [connection, setConnection] = useState<any>(null);
  const [gameState, setGameState] = useState<"lobby" | "hosting" | "joining" | "playing" | "finished">("lobby");
  const [selectedMode, setSelectedMode] = useState<Mode>("duel");
  const [score, setScore] = useState({ me: 0, opponent: 0 });
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [showQR, setShowQR] = useState(false);
  const [opponentName, setOpponentName] = useState("المنافس");

  useEffect(() => {
    // Generate a random 6-character room code
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newPeer = new Peer(roomCode);
    
    newPeer.on("open", (id) => {
      setPeerId(id);
      setPeer(newPeer);
    });

    newPeer.on("error", (err) => {
      console.error("PeerJS error:", err);
      if (err.type === "unavailable-id") {
        // If ID is taken, try again with a different one
        const fallbackId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const fallbackPeer = new Peer(fallbackId);
        fallbackPeer.on("open", (id) => {
          setPeerId(id);
          setPeer(fallbackPeer);
        });
      } else {
        toast.error("خطأ في الاتصال: " + err.message);
      }
    });

    newPeer.on("connection", (conn) => {
      setConnection(conn);
      setGameState("playing");
      toast.success("تم اتصال اللاعب الآخر!");
      setupConnection(conn);
    });

    return () => {
      newPeer.destroy();
    };
  }, []);

  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(peerId);
        toast.success("تم نسخ الرمز!");
      } else {
        throw new Error("Clipboard API not available");
      }
    } catch (err) {
      // Fallback for iframe/unsupported environments
      const textArea = document.createElement("textarea");
      textArea.value = peerId;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        toast.success("تم نسخ الرمز!");
      } catch (err) {
        toast.error("يرجى نسخ الرمز يدوياً: " + peerId);
      }
      document.body.removeChild(textArea);
    }
  };

  const setupConnection = (conn: any) => {
    conn.on("data", (data: any) => {
      if (data.type === "question") {
        setCurrentQuestion(data.question);
        setGameState("playing");
      } else if (data.type === "score_update") {
        setScore(prev => ({ ...prev, opponent: data.score }));
      } else if (data.type === "mode_select") {
        setSelectedMode(data.mode);
      }
    });
  };

  const connectToPeer = () => {
    if (!peer || !targetId) return;
    const conn = peer.connect(targetId);
    setConnection(conn);
    setupConnection(conn);
    conn.on("open", () => {
      setGameState("playing");
      toast.success("تم الاتصال بنجاح!");
      conn.send({ type: "mode_select", mode: selectedMode });
    });
  };

  const modes = [
    { id: "duel", name: "المبارزة", icon: <Users />, desc: "١ ضد ١: من يحصل على نقاط أكثر يفوز", color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "speed", name: "تحدي السرعة", icon: <Zap />, desc: "السرعة هي كل شيء: نقاط أكثر للإجابة الأسرع", color: "text-orange-500", bg: "bg-orange-500/10" },
    { id: "coop", name: "التعاون", icon: <Handshake />, desc: "فريق واحد: اجمعوا النقاط معاً للوصول للهدف", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { id: "king", name: "ملك التلة", icon: <Trophy />, desc: "حافظ على الصدارة لأطول فترة ممكنة", color: "text-purple-500", bg: "bg-purple-500/10" },
    { id: "deathmatch", name: "المباراة القاتلة", icon: <ShieldAlert />, desc: "الخطأ يعني خسارة 'الأرواح': آخر من يبقى يفوز", color: "text-red-500", bg: "bg-red-500/10" },
  ];

  const handleAnswer = (correct: boolean) => {
    const points = correct ? 10 : 0;
    const newScore = score.me + points;
    setScore(prev => ({ ...prev, me: newScore }));
    if (connection) {
      connection.send({ type: "score_update", score: newScore });
    }
    // Logic for next question...
  };

  if (gameState === "lobby") {
    return (
      <div className="space-y-8 py-4 pb-32">
        <div className="flex items-center justify-between">
          <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
            <ChevronRight size={24} />
          </Link>
          <h1 className="text-xl font-bold">اللعب الجماعي (WebRTC)</h1>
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
              className="h-16 rounded-2xl bg-primary text-lg font-bold gap-2"
            >
              إنشاء غرفة
            </Button>
            <Button 
              onClick={() => setGameState("joining")}
              variant="secondary"
              className="h-16 rounded-2xl text-lg font-bold gap-2"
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
      <div className="space-y-8 py-4 text-center">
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
      <div className="space-y-8 py-4 text-center">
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
              <label className="font-bold text-sm mr-2">أدخل رمز الغرفة</label>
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
    return (
      <div className="space-y-8 py-4">
        {/* Battle Header */}
        <div className="flex items-center justify-between bg-card p-4 rounded-[2rem] border border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          
          <div className="text-center">
             <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-2xl mb-2 mx-auto">👤</div>
             <p className="text-xs font-bold truncate w-20">أنت</p>
             <p className="text-2xl font-black text-primary">{score.me}</p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Badge variant="outline" className="rounded-full px-4 py-1 border-primary/20 bg-primary/10 text-primary font-black uppercase tracking-widest text-[10px]">
              {modes.find(m => m.id === selectedMode)?.name}
            </Badge>
            <div className="text-3xl font-black italic opacity-20">VS</div>
            <div className="flex items-center gap-2 text-orange-500 font-bold">
              <Timer size={18} className="animate-pulse" />
              <span>01:45</span>
            </div>
          </div>

          <div className="text-center">
             <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-2xl mb-2 mx-auto">👽</div>
             <p className="text-xs font-bold truncate w-20">{opponentName}</p>
             <p className="text-2xl font-black text-red-500">{score.opponent}</p>
          </div>
        </div>

        {/* Question Area */}
        <div className="bg-card rounded-[2.5rem] p-8 border border-white/5 space-y-8 min-h-[400px] flex flex-col justify-center text-center">
          <h2 className="text-2xl font-black leading-tight">ما هي عاصمة الدولة العثمانية قبل فتح القسطنطينية؟</h2>
          
          <div className="grid gap-4 mt-8">
            <Button onClick={() => handleAnswer(false)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold hover:bg-red-500/10 hover:border-red-500/20 transition-all">بورصة</Button>
            <Button onClick={() => handleAnswer(true)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold border-2 border-primary/20 bg-primary/5">أدرنة</Button>
            <Button onClick={() => handleAnswer(false)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold">قونية</Button>
            <Button onClick={() => handleAnswer(false)} variant="secondary" className="h-16 rounded-2xl text-lg font-bold">أنقرة</Button>
          </div>
        </div>

        {/* Action Logs */}
        <div className="bg-secondary/30 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
             <CheckCircle2 size={14} className="text-emerald-500" />
             أجبت بشكل صحيح!
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-red-500">
             المنافس أخطأ في الإجابة
             <XCircle size={14} />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
