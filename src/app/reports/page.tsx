"use client";

import { useEffect, useState } from "react";
import { Share2, Flame, Trophy, CheckCircle2, Target, TrendingUp, BookOpen, Brain, Clock, Zap, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useUserData } from "@/components/user-provider";

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("week");
  const [data, setData] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState(true);
  const { user, loading: userLoading } = useUserData();

  useEffect(() => {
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
      <div className="space-y-8 py-4 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-full bg-secondary" />
          <div className="space-y-2">
            <div className="h-6 w-20 bg-secondary rounded mx-auto" />
            <div className="h-3 w-32 bg-secondary rounded" />
          </div>
          <div className="w-12 h-12 rounded-full bg-secondary" />
        </div>
        <div className="h-12 bg-secondary rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-secondary/50 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  const displayUser = user || { username: "المتسابق", points: 0, streak: 0, avatar: "", level: 1 };
  
  const summary = [
    { 
      label: "إجمالي النقاط", 
      value: displayUser.points >= 1000 ? `${(displayUser.points / 1000).toFixed(1)}k` : displayUser.points, 
      icon: <Zap size={20} />, 
      color: "text-orange-500", 
      bg: "bg-orange-500/10", 
      trend: "+12%" 
    },
    { 
      label: "الأسئلة المجابة", 
      value: data?.recentActivity?.reduce((acc: number, curr: any) => acc + curr.totalQuestions, 0) || 0, 
      icon: <Brain size={20} />, 
      color: "text-red-500", 
      bg: "bg-red-500/10", 
      trend: "" 
    },
    { 
      label: "أعلى نتيجة", 
      value: `${Math.max(...(data?.recentActivity?.map((a: any) => a.score) || [0]))}%`, 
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
    color: Number(m.avgScore) > 80 ? "bg-primary" : Number(m.avgScore) > 60 ? "bg-orange-500" : "bg-red-500"
  })) || [];

  const recentActivity = data?.recentActivity?.map((a: any) => ({
    title: a.subject,
    time: new Date(a.createdAt).toLocaleDateString("ar-SA", { hour: '2-digit', minute: '2-digit' }),
    points: `+${a.pointsEarned} نقطة`,
    type: a.type,
    icon: a.icon
  })) || [];

  return (
    <div className="space-y-8 py-4 pb-32">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white">
          <Share2 size={20} />
        </button>
        <div className="text-center">
          <h1 className="text-xl font-bold">تقريري</h1>
          <p className="text-[10px] text-muted-foreground font-bold">استمري في التقدم، {displayUser.username}!</p>
        </div>
        <div className="relative">
          <Avatar className="w-12 h-12 border-2 border-primary">
            <AvatarImage src={displayUser.avatar} />
            <AvatarFallback>{displayUser.username[0]}</AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-1 -right-1 bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full border-2 border-background">
            {displayUser.level} م
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-secondary/30 rounded-2xl p-1 flex">
        {["الكل", "هذا الشهر", "هذا الأسبوع"].map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i === 0 ? "all" : i === 1 ? "month" : "week")}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
              (activeTab === "all" && i === 0) || (activeTab === "month" && i === 1) || (activeTab === "week" && i === 2)
                ? "bg-primary text-white shadow-lg" 
                : "text-muted-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Performance Summary */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-red-500 font-bold">+15% مقارنة بالماضي</span>
          <h2 className="font-black text-xl text-right">ملخص الأداء</h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {summary.map((item, i) => (
            <div key={i} className="bg-card/50 rounded-3xl p-5 border border-white/5 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                {item.trend && (
                  <span className={cn(
                    "text-[8px] font-bold px-1.5 py-0.5 rounded-md",
                    item.trend.includes('+') ? "text-green-500 bg-green-500/10" : "text-primary bg-primary/10"
                  )}>
                    {item.trend}
                  </span>
                )}
                <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", item.bg, item.color)}>
                  {item.icon}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-black">{item.value}</p>
                <p className="text-[10px] font-bold text-muted-foreground text-right">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Learning Curve */}
      <section className="bg-card/50 rounded-[2.5rem] p-6 border border-white/5 space-y-6">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground">
            <TrendingUp size={20} />
          </div>
          <div className="text-right">
            <h2 className="font-black text-lg">منحنى التعلم</h2>
            <p className="text-[10px] text-primary font-bold">أفضل ١٠% من الطلاب</p>
          </div>
        </div>

        <div className="h-32 flex items-end gap-2 relative">
          <div className="absolute top-0 right-1/4 bg-white text-black text-[10px] font-black px-2 py-1 rounded-lg shadow-xl shadow-white/10 z-10">
            نقطة {Math.round(data?.mastery?.reduce((acc: number, curr: any) => acc + Number(curr.avgScore), 0) / (data?.mastery?.length || 1))}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-white" />
          </div>
          
          <svg className="absolute inset-0 w-full h-full preserve-3d" viewBox="0 0 100 40">
            <path 
              d="M0 35 Q10 10 25 20 T50 30 T75 10 T100 25" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="3" 
              className="text-primary"
            />
            <circle cx="25" cy="20" r="2" fill="currentColor" className="text-primary" />
            <circle cx="50" cy="30" r="2" fill="currentColor" className="text-primary" />
            <circle cx="75" cy="10" r="2" fill="currentColor" className="text-primary" />
          </svg>
        </div>
        
        <div className="flex justify-between text-[10px] font-bold text-muted-foreground px-2">
          <span>السبت</span>
          <span>الجمعة</span>
          <span>الخميس</span>
          <span>الأربعاء</span>
          <span>الثلاثاء</span>
          <span>الاثنين</span>
          <span>الأحد</span>
        </div>
      </section>

      {/* Subject Mastery */}
      <section className="space-y-4">
        <h2 className="font-black text-xl text-right">إتقان المواد</h2>
        <div className="bg-card/50 rounded-[2.5rem] p-6 border border-white/5 space-y-6">
          {mastery.length > 0 ? mastery.map((item: any, i: number) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold">{item.progress}%</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{item.subject}</span>
                  <div className="w-6 h-6 rounded-lg bg-secondary flex items-center justify-center text-[10px] font-black">
                    {item.subject === 'الرياضيات' ? 'Σ' : item.subject === 'العلوم' ? '🔬' : item.subject === 'التاريخ' ? '📜' : '📚'}
                  </div>
                </div>
              </div>
              <Progress value={item.progress} className="h-1.5 bg-secondary" indicatorClassName={item.color} />
            </div>
          )) : (
            <p className="text-center text-muted-foreground text-sm font-bold">لا يوجد بيانات إتقان بعد</p>
          )}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="space-y-4 pb-12">
        <h2 className="font-black text-xl text-right">النشاط الأخير</h2>
        <div className="grid gap-3">
          {recentActivity.length > 0 ? recentActivity.map((activity: any, i: number) => (
            <div key={i} className="bg-card/50 rounded-3xl p-4 border border-white/5 flex items-center justify-between">
               <div className="text-left">
                  <p className={cn(
                    "text-[10px] font-bold",
                    activity.type === 'win' ? "text-green-500" : "text-primary"
                  )}>
                    {activity.points}
                  </p>
                  <p className="text-[8px] font-bold text-muted-foreground">
                    {activity.type === 'win' ? 'فوز' : 'خسارة'}
                  </p>
               </div>
               <div className="flex items-center gap-3">
                  <div className="text-right">
                    <h4 className="font-bold text-sm">{activity.title}</h4>
                    <p className="text-[10px] text-muted-foreground">{activity.time}</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center text-2xl">
                    {activity.icon}
                  </div>
               </div>
            </div>
          )) : (
            <p className="text-center text-muted-foreground text-sm font-bold">لا يوجد نشاط أخير بعد</p>
          )}
        </div>
      </section>
    </div>
  );
}

