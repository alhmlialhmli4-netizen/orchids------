"use client";

import { useState, useEffect } from "react";
import { 
  Bell, 
  ChevronRight, 
  Trash2, 
  CheckCircle2, 
  Info, 
  AlertTriangle, 
  XCircle,
  Loader2,
  Inbox
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (error) {
      toast.error("فشل في تحميل الإشعارات");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: number) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead: true }),
      });
      if (res.ok) {
        setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      const res = await fetch(`/api/notifications?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotifications(notifications.filter(n => n.id !== id));
        toast.success("تم حذف الإشعار");
      }
    } catch (error) {
      toast.error("فشل حذف الإشعار");
    }
  };

    const clearAll = async () => {
      toast("هل أنت متأكد من مسح جميع الإشعارات؟", {
        action: {
          label: "تأكيد المسح",
          onClick: async () => {
            try {
              const res = await fetch("/api/notifications", { method: "DELETE" });
              if (res.ok) {
                setNotifications([]);
                toast.success("تم مسح جميع الإشعارات");
              }
            } catch (error) {
              toast.error("فشل مسح الإشعارات");
            }
          }
        }
      });
    };

  const getIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle2 className="text-green-500" />;
      case "warning": return <AlertTriangle className="text-yellow-500" />;
      case "error": return <XCircle className="text-red-500" />;
      default: return <Info className="text-blue-500" />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 pb-24 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary text-white hover:bg-secondary/80 transition-colors">
          <ChevronRight size={24} />
        </Link>
        <h1 className="text-2xl font-black">الإشعارات</h1>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={clearAll}
          disabled={notifications.length === 0}
          className="text-red-500 hover:text-red-600 hover:bg-red-500/10 font-bold"
        >
          مسح الكل
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground font-bold">جاري جلب الإشعارات...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center">
            <Inbox size={40} className="text-muted-foreground/30" />
          </div>
          <div className="space-y-1">
            <p className="font-bold text-xl">لا توجد إشعارات</p>
            <p className="text-sm text-muted-foreground">ستظهر الإشعارات الجديدة هنا</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div 
              key={notification.id}
              onClick={() => !notification.isRead && markAsRead(notification.id)}
              className={cn(
                "relative group flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer",
                notification.isRead 
                  ? "bg-card/50 border-white/5 opacity-80" 
                  : "bg-card border-primary/20 shadow-lg shadow-primary/5"
              )}
            >
              {!notification.isRead && (
                <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-primary animate-pulse" />
              )}
              
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                notification.isRead ? "bg-secondary" : "bg-primary/10"
              )}>
                {getIcon(notification.type)}
              </div>

              <div className="flex-1 space-y-1 text-right">
                <h3 className="font-black text-sm md:text-base leading-tight">
                  {notification.title}
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                  {notification.message}
                </p>
                <p className="text-[10px] font-bold text-muted-foreground/50 pt-1">
                  {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: ar })}
                </p>
              </div>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNotification(notification.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
