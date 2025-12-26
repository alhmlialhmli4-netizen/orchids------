"use client";

import { useState, useEffect } from "react";
import { ChevronRight, History, Heart, Zap, Shield, Timer, ShoppingCart, Gem, Coins, Clock, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";

export default function StorePage() {
  const [activeTab, setActiveTab] = useState("featured");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/user");
      const data = await res.json();
      if (data && !data.error) {
        setUser(data);
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleBuy = async (price: number, type: 'coins' | 'gems', itemName: string) => {
    if (!user) return;

    const currentBalance = type === 'coins' ? user.coins : user.gems;
    if (currentBalance < price) {
      toast.error(`ليس لديك ما يكفي من ${type === 'coins' ? 'العملات' : 'الجواهر'}`);
      return;
    }

    try {
      const newBalance = currentBalance - price;
      const updates = type === 'coins' ? { coins: newBalance } : { gems: newBalance };

      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        toast.success(`تم شراء ${itemName} بنجاح!`);
      } else {
        toast.error("حدث خطأ أثناء عملية الشراء");
      }
    } catch (err) {
      toast.error("فشل الاتصال بالخادم");
    }
  };

  const tabs = [
    { id: "featured", name: "مميز" },
    { id: "boosts", name: "تعزيزات" },
    { id: "themes", name: "مظاهر" },
    { id: "packs", name: "حزم" },
  ];

  const boosts = [
    {
      id: 1,
      name: "تجميد الوقت",
      desc: "أوقف المؤقت لمدة ١٠ ثوانٍ أثناء الأسئلة الصعبة.",
      price: 200,
      type: "coins",
      icon: <Timer size={24} className="text-blue-400" />,
      bg: "bg-blue-400/10"
    },
    {
      id: 2,
      name: "نقاط خبرة مضاعفة",
      desc: "احصل على ضعف نقاط الخبرة لمدة ٣٠ دقيقة قادمة.",
      price: 350,
      type: "coins",
      icon: <Zap size={24} className="text-purple-400" />,
      bg: "bg-purple-400/10"
    },
    {
      id: 3,
      name: "حماية الحماسة",
      desc: "احم تتابعك اليومي (Streak) إذا فاتك يوم من التدريب.",
      price: 50,
      type: "gems",
      icon: <Shield size={24} className="text-orange-400" />,
      bg: "bg-orange-400/10"
    }
  ];

  const avatars = [
    { id: 1, name: "حارس الغابة", price: 1200, color: "bg-emerald-500/20", icon: "🌳" },
    { id: 2, name: "مستكشف الفضاء", price: 1500, color: "bg-indigo-500/20", icon: "🚀" },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground font-bold">جاري تحميل المتجر...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4 pb-12" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-foreground hover:scale-110 transition-transform">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-xl font-bold">المتجر</h1>
        <button className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <History size={20} />
        </button>
      </div>

      {/* Currency */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-secondary/50 rounded-2xl p-4 flex items-center justify-between border border-white/5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Gem size={20} className="text-purple-500" fill="currentColor" />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-muted-foreground">الجواهر</p>
            <p className="text-xl font-black tabular-nums">{user?.gems || 0}</p>
          </div>
        </div>
        <div className="bg-secondary/50 rounded-2xl p-4 flex items-center justify-between border border-white/5">
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
            <Coins size={20} className="text-orange-500" fill="currentColor" />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-muted-foreground">العملات</p>
            <p className="text-xl font-black tabular-nums">{user?.coins?.toLocaleString() || 0}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-secondary/30 rounded-2xl p-1 flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
              activeTab === tab.id ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Daily Deals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-500 text-xs font-bold border border-orange-500/20">
            <Clock size={14} />
            ٠٤:٣٢:١٠
          </div>
          <div className="flex items-center gap-2">
            <h2 className="font-black text-xl">عروض يومية</h2>
            <Star size={18} className="text-orange-500" fill="currentColor" />
          </div>
        </div>

        <div className="bg-card rounded-[2.5rem] p-8 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-6 right-6 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-lg">
            أفضل قيمة
          </div>
          
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-20 h-20 rounded-[2rem] bg-red-500/10 flex items-center justify-center shadow-2xl shadow-red-500/20">
              <Heart size={40} className="text-red-500" fill="currentColor" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black">قلوب غير محدودة</h3>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-[240px]">
                العب دون خسارة محاولات لمدة ٢٤ ساعة متواصلة.
              </p>
            </div>
            
            <div className="w-full flex items-center justify-between pt-4">
              <Button 
                onClick={() => handleBuy(350, 'gems', 'قلوب غير محدودة')}
                className="flex-1 max-w-[140px] h-14 rounded-2xl bg-primary text-lg font-black shadow-xl shadow-primary/20 gap-2"
              >
                <ShoppingCart size={20} />
                شراء
              </Button>
              <div className="text-right">
                <p className="text-[10px] font-bold text-muted-foreground line-through decoration-primary">٥٠٠ جوهرة</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black tabular-nums">٣٥٠</span>
                  <Gem size={20} className="text-purple-500" fill="currentColor" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Boosts */}
      <section className="space-y-4">
        <h2 className="font-black text-xl text-right">تعزيزات اللعب</h2>
        <div className="grid gap-4">
          {boosts.map((boost) => (
            <div key={boost.id} className="bg-card/50 rounded-3xl p-5 border border-white/5 flex items-center gap-4">
              <div className={cn("w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center", boost.bg)}>
                {boost.icon}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-1.5 px-2 py-0.5 bg-secondary rounded-lg">
                    <span className="text-xs font-black tabular-nums">{boost.price}</span>
                    {boost.type === 'gems' ? <Gem size={12} className="text-purple-500" /> : <Coins size={12} className="text-orange-500" />}
                  </div>
                  <h4 className="font-bold text-base">{boost.name}</h4>
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed text-right">{boost.desc}</p>
                <button 
                  onClick={() => handleBuy(boost.price, boost.type as any, boost.name)}
                  className="mt-2 w-full py-2 rounded-xl bg-secondary text-xs font-bold hover:bg-primary hover:text-white transition-all"
                >
                  شراء
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Avatars */}
      <section className="space-y-4 pb-12">
        <div className="flex items-center justify-between">
          <button className="text-primary font-bold text-sm">عرض الكل</button>
          <h2 className="font-black text-xl">الصور الرمزية والأشكال</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {avatars.map((avatar) => (
            <div key={avatar.id} className="bg-card/50 rounded-[2rem] p-5 border border-white/5 space-y-4">
              <div className={cn("aspect-square rounded-[1.5rem] flex items-center justify-center text-4xl", avatar.color)}>
                {avatar.icon}
              </div>
              <div className="space-y-1 text-center">
                <h4 className="font-bold text-sm">{avatar.name}</h4>
                <div className="flex items-center justify-center gap-1">
                  <span className="text-xs font-black tabular-nums text-orange-500">{avatar.price}</span>
                  <Coins size={12} className="text-orange-500" />
                </div>
              </div>
              <Button 
                onClick={() => handleBuy(avatar.price, 'coins', avatar.name)}
                variant="secondary" 
                className="w-full h-10 rounded-xl text-xs font-bold hover:bg-primary hover:text-white"
              >
                شراء
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
