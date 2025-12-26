"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Flame, Trophy, Play, Settings2, GraduationCap, Zap, ChevronLeft, Loader2, ShoppingBag, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";

  import { useUserData } from "@/components/user-provider";

  export default function Home() {
    const { hasAppLoaded, setHasAppLoaded } = useUserData();
    const [loading, setLoading] = useState(!hasAppLoaded);
    const [progress, setProgress] = useState(hasAppLoaded ? 100 : 0);
    const [userData, setUserData] = useState<any>(null);
    const [reportsData, setReportsData] = useState<any>(null);
  
    useEffect(() => {
      if (hasAppLoaded) {
        setLoading(false);
        return;
      }

      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            setTimeout(() => {
              setLoading(false);
              setHasAppLoaded(true);
              sessionStorage.setItem("app_has_loaded", "true");
            }, 500);
            return 100;
          }
          return prev + 2;
        });
      }, 30);
  
      const fetchData = async () => {
        try {
          const [userRes, reportsRes] = await Promise.all([
            fetch("/api/user"),
            fetch("/api/reports")
          ]);
          const user = await userRes.json();
          const reports = await reportsRes.json();
          setUserData(user);
          setReportsData(reports);
        } catch (err) {
          console.error("Failed to fetch home data:", err);
        }
      };
  
      fetchData();
      return () => {
        clearInterval(timer);
      };
    }, [hasAppLoaded, setHasAppLoaded]);

  const masteryAvg = reportsData?.mastery?.length 
    ? Math.round(reportsData.mastery.reduce((acc: number, curr: any) => acc + Number(curr.avgScore), 0) / reportsData.mastery.length)
    : 0;

  return (
    <AnimatePresence mode="wait">
      {loading ? (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center p-12 overflow-hidden"
          >
            <div className="absolute inset-0 bg-primary/5 -z-10 blur-3xl opacity-20" />
            <div className="relative w-48 h-48 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary"
              />
              <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center shadow-[0_0_80px_rgba(var(--primary),0.2)]">
                <GraduationCap size={64} className="text-primary" />
              </div>
            </div>
            
            <div className="mt-12 text-center">
              <h1 className="text-4xl font-black text-foreground mb-2 tracking-tighter">مسابقة المعرفة</h1>
              <p className="text-muted-foreground font-medium">المنصة التعليمية الأكثر ذكاءً</p>
            </div>

            <div className="mt-auto w-full max-w-xs space-y-4">
              <div className="flex justify-between items-end text-primary font-bold">
                <span className="text-sm opacity-50 font-normal">جاري التحميل...</span>
                <span className="text-2xl tracking-tighter">%{progress}</span>
              </div>
              <div className="relative h-2 w-full bg-secondary rounded-full overflow-hidden">
                <motion.div 
                  className="absolute top-0 right-0 h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em] opacity-40">
                DramaStream Edu Engine
              </p>
            </div>
          </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8 py-4"
        >
          {/* Search Section */}
          <div className="relative group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
            <Input 
              placeholder="ابحث عن درس، مادة، أو مستوى..." 
              className="pr-12 h-14 bg-secondary border-none rounded-2xl text-lg focus-visible:ring-1 focus-visible:ring-primary/50 text-right"
            />
            <button className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-primary/10 rounded-lg text-primary">
              <Settings2 size={18} />
            </button>
          </div>

          {/* Teacher Mode Banner */}
          <div className="relative overflow-hidden rounded-[2.5rem] bg-card border border-white/5 p-6 flex items-center justify-between group">
            <div className="relative z-10 text-right">
              <div className="flex items-center gap-2 mb-1 justify-end">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <h3 className="font-bold text-xl">وضع المعلم مفعل</h3>
              </div>
              <p className="text-sm text-muted-foreground max-w-[200px] ml-auto">
                يمكنك الآن إضافة وتعديل أسئلة المنهج
              </p>
              <Link href="/teacher">
                <Button className="mt-4 rounded-xl px-6 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                  <Settings2 className="ml-2" size={18} />
                  إدارة
                </Button>
              </Link>
            </div>
            <div className="absolute -left-4 -bottom-4 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />
            <GraduationCap size={120} className="absolute -left-4 opacity-5 -rotate-12 group-hover:scale-110 transition-transform" />
          </div>

          {/* Game Modes */}
            <section className="space-y-4">
              <div className="flex items-center justify-between flex-row-reverse">
                <h2 className="text-2xl font-black">أوضاع اللعب</h2>
                <Link href="/categories">
                  <button className="text-primary font-bold text-sm">عرض الكل</button>
                </Link>
              </div>


            <div className="grid gap-4">
              {/* Featured Card */}
              <Link href="/quiz">
                <div className="relative aspect-[16/9] rounded-[2rem] overflow-hidden group cursor-pointer">
                  <img 
                    src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop" 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    alt="Daily Challenge"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0505] via-transparent to-transparent" />
                  <div className="absolute bottom-6 right-6 text-right">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-500 text-xs font-bold border border-orange-500/30 mb-2">
                      <Flame size={14} />
                      شائع
                    </div>
                    <h3 className="text-3xl font-black text-white mb-1">التحدي اليومي</h3>
                    <p className="text-white/70 text-sm">نافس أصدقائك واحصل على نقاط مضاعفة</p>
                  </div>
                  <button className="absolute bottom-6 left-6 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:bg-primary group-hover:border-primary transition-all">
                    <ChevronLeft size={24} />
                  </button>
                </div>
              </Link>

              <div className="grid grid-cols-2 gap-4">
                <Link href="/quiz">
                  <div className="bg-card rounded-[2rem] p-6 border border-white/5 space-y-4 relative overflow-hidden group cursor-pointer h-full">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                      <Zap size={24} fill="currentColor" />
                    </div>
                    <div className="text-right">
                      <h4 className="font-bold text-lg">اختبار سريع</h4>
                      <p className="text-xs text-muted-foreground">أسئلة عشوائية لمراجعة معلوماتك بسرعة</p>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">5 دقيقة</span>
                  </div>
                </Link>

                <Link href="/reports">
                  <div className="bg-card rounded-[2rem] p-6 border border-white/5 space-y-4 relative overflow-hidden group cursor-pointer h-full">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                      <Trophy size={24} />
                    </div>
                    <div className="space-y-2 text-right">
                      <h4 className="font-bold text-lg">إتقان المادة</h4>
                      <div className="space-y-1">
                        <Progress value={masteryAvg} className="h-1.5 bg-secondary" />
                        <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                          <span>التقدم: %{masteryAvg}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">إحصائيات كاملة</span>
                  </div>
                </Link>
              </div>

              {/* Multiplayer Card */}
              <Link href="/select-questions">
                <div className="bg-gradient-to-br from-blue-600/20 to-emerald-600/20 rounded-[2.5rem] p-8 border border-white/5 flex items-center justify-between group cursor-pointer hover:scale-[1.02] transition-all relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Users size={80} />
                  </div>
                  <div className="relative z-10 text-right">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-3 border border-emerald-500/30">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      جديد: شبكة محلية
                    </div>
                    <h4 className="text-2xl font-black text-white mb-1">اللعب الجماعي P2P</h4>
                    <p className="text-sm text-white/60">نافس أصدقائك في نفس الغرفة بدون إنترنت</p>
                    <div className="flex gap-2 mt-4 justify-end">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[10px] font-bold">٥ أوضاع</div>
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[10px] font-bold">WebRTC</div>
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:bg-primary group-hover:border-primary transition-all">
                    <ChevronLeft size={32} />
                  </div>
                </div>
              </Link>

              {/* Store Access Card */}
              <Link href="/store">
                <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-[2rem] p-6 border border-white/5 flex items-center justify-between group cursor-pointer hover:from-purple-600/30 hover:to-pink-600/30 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <ShoppingBag size={24} />
                  </div>
                  <div className="text-right flex-1 px-4">
                    <h4 className="font-bold text-lg">المتجر الأكاديمي</h4>
                    <p className="text-xs text-muted-foreground">استبدل نقاطك بتعزيزات ومظاهر رائعة</p>
                  </div>
                  <ChevronLeft className="text-muted-foreground group-hover:text-white transition-colors" />
                </div>
              </Link>
            </div>
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
