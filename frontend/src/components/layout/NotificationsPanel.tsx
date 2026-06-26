import { useState, useRef, useEffect } from "react";
import { Bell, Trophy, Vote, CalendarCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { notificationsApi, type Notification, type NotificationType } from "@/services/api";

const titleMap: Record<NotificationType, string> = {
  EVENT: "Evento",
  VOTING: "Votación",
  PROJECT: "Proyecto",
  USER: "Sistema",
};

const iconMap: Record<NotificationType, React.ReactNode> = {
  EVENT: <CalendarCheck className="h-4 w-4 text-blue-500" />,
  VOTING: <Vote className="h-4 w-4 text-violet-500" />,
  PROJECT: <Trophy className="h-4 w-4 text-amber-500" />,
  USER: <Info className="h-4 w-4 text-gray-400" />,
};

const bgMap: Record<NotificationType, string> = {
  EVENT: "bg-blue-50",
  VOTING: "bg-violet-50",
  PROJECT: "bg-amber-50",
  USER: "bg-gray-50",
};

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Ahora";
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Ayer";
  return `Hace ${days} días`;
}

export default function NotificationsPanel() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notificationsApi.getMe().then((res) => setNotifications(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const visible = notifications.filter((n) => !dismissed.has(n.id));
  const unreadCount = visible.filter((n) => !readIds.has(n.id)).length;

  const dismiss = (id: string) => setDismissed((prev) => new Set(prev).add(id));
  const markRead = (id: string) => setReadIds((prev) => new Set(prev).add(id));

  return (
    <div ref={panelRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-full transition-colors",
          open
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
        )}
        aria-label="Notificaciones"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-border bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex items-center px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold">Notificaciones</span>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-border">
            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
                <Bell className="h-8 w-8 opacity-30" />
                <p className="text-sm">Sin notificaciones</p>
              </div>
            ) : (
              visible.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={cn(
                    "group relative flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-muted/50",
                    !readIds.has(n.id) && "bg-muted/20"
                  )}
                >
                  <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", bgMap[n.type])}>
                    {iconMap[n.type]}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug">{titleMap[n.type]}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground leading-snug line-clamp-2">{n.message}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground/70">{formatRelativeTime(n.createdAt)}</p>
                  </div>

                  {!readIds.has(n.id) && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  )}

                  <button
                    onClick={(e) => { e.stopPropagation(); dismiss(n.id); }}
                    className="absolute right-2 top-2 hidden group-hover:flex h-6 w-6 items-center justify-center rounded-full hover:bg-gray-200 text-muted-foreground transition-colors"
                    aria-label="Descartar"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
