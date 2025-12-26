"use client";

import { useEffect, useState } from "react";
import { Share2, Flame, Trophy, CheckCircle2, Target, TrendingUp, BookOpen, Brain, Clock, Zap, Loader2, Star, ShieldCheck, ChevronLeft, Gem } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useUserData } from "@/components/user-provider";
import { motion } from "framer-motion";

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("week");
  const [data, setData] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState(true);
  const { user, loading: userLoading, refreshUser } = useUserData();

  useEffect(() => {
    refreshUser?.();
    fetch("/api/reports")
      .then((res) => res.json())
      .then((json) => {
        if (json.error) throw new Error(json.error);
        setData(json);
        setApiLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch reports:", err);
        setApiLoading(false);
        setData({ recentActivity: [], mastery: [] });
      });
  }, []);

  const isLoading = userLoading || apiLoading;

  if (isLoading) {
    return (
      <div className="space-y-8 py-4 animate-pulse p-6">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-full bg-secondary" />
          <div className="h-6 w-32 bg-secondary rounded" />
          <div className="w-12 h-12 rounded-full bg-secondary" />
        </div>
        <div className="h-40 bg-secondary rounded-[2.5rem]" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-secondary/50 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  const displayUser = data?.user || user || { 
    username: "المتسابق", 
    points: 0, 
    streak: 0, 
    avatar: "", 
    level: 1,
    rankName: "مبتدئ",
    progressToNextLevel: 0,
    expInCurrentLevel: 0,
    expNeededForNextLevel: 500
  };
  
  const summary = [
    { 
      label: "إجمالي النقاط", 
      value: displayUser.points >= 1000 ? `${(displayUser.points / 1000).toFixed(1)}k` : displayUser.points, 
      icon: <Star size={20} />, 
      color: "text-amber-500", 
      bg: "bg-amber-500/10", 
      trend: "+12%" 
    },
    { 
      label: "الأسئلة المجابة", 
      value: data?.recentActivity?.reduce((acc: number, curr: any) => acc + curr.totalQuestions, 0) || 0, 
      icon: <Brain size={20} />, 
      color: "text-blue-500", 
      bg: "bg-blue-500/10", 
      trend: "" 
    },
    { 
      label: "أعلى نتيجة", 
      value: `${Math.max(...(data?.recentActivity?.map((a: any) => a.score) || [0]), 0)}%`, 
      icon: <Trophy size={20} />, 
      color: "text-yellow-500", 
      bg: "bg-yellow-500/10", 
      trend: "جديد" 
    },
    { 
      label: "سلسلة الحماسة", 
      value: `${displayUser.streak} يوم`, 
      icon: <Flame size={20} />, 
      color: "text-orange-600", 
      bg: "bg-orange-600/10", 
      trend: "" 
    },
  ];

  const mastery = data?.mastery?.map((m: any) => ({
    subject: m.subject,
    progress: Math.round(Number(m.avgScore)),
    color: Number(m.avgScore) > 80 ? "bg-primary" : Number(m.avgScore) > 60 ? "bg-amber-500" : "bg-red-500"
  })) || [];

  const recentActivity = data?.recentActivity?.map((a: any) => ({
    title: a.subject,
    time: new Date(a.createdAt).toLocaleDateString("ar-SA", { hour: '2-digit', minute: '2-digit' }),
    points: `+${a.pointsEarned} XP`,
    type: a.type,
    icon: a.icon
  })) || [];

  return (
    <div className="space-y-8 py-6 pb-32 px-4 max-w-2xl mx-auto">
      {/* Luxurious Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <button className="w-12 h-12 flex items-center justify-center rounded-2xl bg-secondary/50 backdrop-blur-xl border border-white/5 text-white hover:bg-secondary transition-all">
          <Share2 size={20} />
        </button>
        <div className="text-center">
          <h1 className="text-2xl font-black bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">إحصائياتي</h1>
          <div className="flex items-center gap-1 justify-center mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-wider">مستوى الاحتراف: {displayUser.rankName}</p>
          </div>
        </div>
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-amber-500 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
          <Avatar className="w-14 h-14 border-2 border-background relative">
            <AvatarImage src={displayUser.avatar} />
            <AvatarFallback className="bg-secondary text-lg font-black">{displayUser.username[0]}</AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-1 -right-1 bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-background shadow-lg">
            {displayUser.level}
          </div>
        </div>
      </motion.div>

      {/* Level & XP Card - High End */}
      <motion.section 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-amber-500/10 rounded-[2.5rem] -z-10" />
        <div className="bg-card/40 backdrop-blur-2xl rounded-[2.5rem] p-8 border border-white/10 space-y-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-primary" size={24} />
                <h2 className="text-3xl font-black">{displayUser.rankName}</h2>
              </div>
              <p className="text-sm font-bold text-muted-foreground">المستوى {displayUser.level}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-1">XP للمستوى التالي</p>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-2xl font-black text-primary">{500 - displayUser.expInCurrentLevel}</span>
                <Zap size={18} className="text-amber-500" fill="currentColor" />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-black">
              <span className="text-muted-foreground">{displayUser.expInCurrentLevel} XP</span>
              <span className="text-primary">{displayUser.progressToNextLevel}%</span>
            </div>
            <div className="h-4 bg-secondary/50 rounded-full p-1 overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${displayUser.progressToNextLevel}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">الجواهر</p>
              <div className="flex items-center justify-center gap-1.5">
                <Gem size={14} className="text-blue-400" fill="currentColor" />
                <span className="font-black">{displayUser.gems}</span>
              </div>
            </div>
            <div className="text-center space-y-1 border-x border-white/5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">العملات</p>
              <div className="flex items-center justify-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-500 flex items-center justify-center text-[8px] font-black text-white">C</span>
                <span className="font-black">{displayUser.coins}</span>
              </div>
            </div>
            <div className="text-center space-y-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase">الترتيب</p>
              <div className="flex items-center justify-center gap-1.5">
                <Trophy size={14} className="text-amber-500" />
                <span className="font-black">#24</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Tabs - Luxurious UI */}
      <div className="bg-secondary/20 backdrop-blur-md rounded-2xl p-1.5 flex border border-white/5">
        {["الكل", "هذا الشهر", "هذا الأسبوع"].map((tab, i) => {
          const tabKey = i === 0 ? "all" : i === 1 ? "month" : "week";
          const isActive = activeTab === tabKey;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tabKey)}
              className={cn(
                "flex-1 py-3.5 rounded-xl text-sm font-black transition-all relative overflow-hidden",
                isActive ? "text-white" : "text-muted-foreground hover:text-white"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80 shadow-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          );
        })}
      </div>

      {/* Performance Summary Grid */}
      <section className="space-y-5">
        <div className="flex items-center justify-between px-2">
          <h2 className="font-black text-xl tracking-tight">ملخص الإنجازات</h2>
          <span className="text-[10px] font-black px-2 py-1 rounded-full bg-green-500/10 text-green-500 border border-green-500/20 uppercase tracking-tighter">نشاط مرتفع</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {summary.map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (i * 0.05) }}
              className="group bg-card/40 backdrop-blur-md rounded-[2rem] p-6 border border-white/5 hover:border-primary/30 transition-all hover:translate-y-[-4px]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", item.bg, item.color)}>
                  {item.icon}
                </div>
                {item.trend && (
                  <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-green-500/10 text-green-500 border border-green-500/10">
                    {item.trend}
                  </span>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-black tracking-tighter">{item.value}</p>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{item.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Subject Mastery - Redesigned */}
      <section className="space-y-5">
        <div className="flex items-center justify-between px-2">
          <h2 className="font-black text-xl tracking-tight">إتقان المواد</h2>
          <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline decoration-2 underline-offset-4">عرض الكل</button>
        </div>
        <div className="bg-card/40 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/5 space-y-8">
          {mastery.length > 0 ? mastery.map((item: any, i: number) => (
            <div key={i} className="space-y-3">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center text-xl shadow-inner border border-white/5">
                    {item.subject === 'الرياضيات' ? 'Σ' : item.subject === 'العلوم' ? '🔬' : item.subject === 'التاريخ' ? '📜' : '📚'}
                  </div>
                  <div>
                    <h4 className="font-black text-sm">{item.subject}</h4>
                    <p className="text-[10px] text-muted-foreground font-bold">مستوى متقدم</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black">{item.progress}%</span>
                </div>
              </div>
              <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${item.progress}%` }}
                  transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                  className={cn("h-full rounded-full shadow-lg", item.color)} 
                />
              </div>
            </div>
          )) : (
            <div className="text-center py-8 space-y-3">
              <div className="w-16 h-16 rounded-full bg-secondary/50 mx-auto flex items-center justify-center text-muted-foreground/30">
                <BookOpen size={32} />
              </div>
              <p className="text-muted-foreground text-sm font-bold">ابدأ الاختبارات لترى مدى إتقانك للمواد</p>
            </div>
          )}
        </div>
      </section>

      {/* Recent Activity - High End Timeline */}
      <section className="space-y-5 pb-12">
        <h2 className="font-black text-xl px-2">النشاط الأخير</h2>
        <div className="grid gap-4">
          {recentActivity.length > 0 ? recentActivity.map((activity: any, i: number) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + (i * 0.05) }}
              className="bg-card/40 backdrop-blur-md rounded-[2rem] p-5 border border-white/5 flex items-center justify-between hover:bg-secondary/30 transition-all cursor-default group"
            >
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-secondary/50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-inner border border-white/5">
                    {activity.icon}
                  </div>
                  <div>
                    <h4 className="font-black text-sm">{activity.title}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Clock size={10} className="text-muted-foreground" />
                      <p className="text-[10px] text-muted-foreground font-bold">{activity.time}</p>
                    </div>
                  </div>
               </div>
               <div className="text-right">
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black border",
                    activity.type === 'win' 
                      ? "bg-green-500/10 text-green-500 border-green-500/20" 
                      : "bg-primary/10 text-primary border-primary/20"
                  )}>
                    {activity.points}
                  </div>
                  <p className="text-[8px] font-black text-muted-foreground mt-1.5 uppercase tracking-widest">
                    {activity.type === 'win' ? 'تحقيق النصر' : 'تحدي جديد'}
                  </p>
               </div>
            </motion.div>
          )) : (
            <p className="text-center text-muted-foreground text-sm font-bold py-10 bg-secondary/20 rounded-[2rem] border border-dashed border-white/10">لا يوجد نشاط مسجل حتى الآن</p>
          )}
        </div>
      </section>
    </div>
  );
}

