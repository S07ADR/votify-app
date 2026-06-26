import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { categoriesApi, votingSessionsApi, type VotingSession, type VotingSessionStatus } from "@/services/api";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_STEPS: VotingSessionStatus[] = ["PENDING", "ACTIVE", "CLOSED"];

const STATUS_META: Record<VotingSessionStatus, string> = {
  PENDING: "Pendiente",
  ACTIVE:  "Activa",
  CLOSED:  "Cerrada",
};

interface RowProps {
  categoryName: string;
  session: VotingSession;
  onStatusChange: (sessionId: string, newStatus: VotingSessionStatus) => void;
}

function SessionStatusRow({ categoryName, session, onStatusChange }: RowProps) {
  const [pending, setPending] = useState<VotingSessionStatus | null>(null);
  const currentStatus: VotingSessionStatus = session.votingSessionType ?? "PENDING";
  const currentIndex = STATUS_STEPS.indexOf(currentStatus);
  const pendingIndex = pending !== null ? STATUS_STEPS.indexOf(pending) : -1;
  const isBackward = pendingIndex < currentIndex;

  return (
    <>
      <div className="flex items-center gap-4 px-3 py-6 border-b last:border-0">
        <span className="text-sm font-medium w-52 shrink-0 truncate pl-4">{categoryName}</span>

        <div className="flex items-start flex-1 px-4">
          {STATUS_STEPS.map((s, i) => {
            const isCompleted = i < currentIndex;
            const isCurrent = i === currentIndex;
            return (
              <>
                <button
                  key={s}
                  type="button"
                  onClick={() => s !== currentStatus && setPending(s)}
                  className={cn(
                    "flex flex-col items-center gap-1 min-w-[56px]",
                    s !== currentStatus ? "cursor-pointer hover:opacity-70" : "cursor-default",
                  )}
                >
                  <div
                    className={cn(
                      "h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-semibold border-2 transition-all shrink-0",
                      isCompleted && "bg-primary border-primary text-primary-foreground",
                      isCurrent && "bg-background border-primary text-primary ring-2 ring-primary/20",
                      !isCompleted && !isCurrent && "bg-muted border-muted-foreground/30 text-muted-foreground",
                    )}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-medium text-center leading-tight",
                      isCurrent ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {STATUS_META[s]}
                  </span>
                </button>
                {i < STATUS_STEPS.length - 1 && (
                  <div key={`line-${i}`} className={cn("flex-1 h-px mt-[13px] mx-2", i < currentIndex ? "bg-primary" : "bg-border")} />
                )}
              </>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title="Cambiar estado de sesión"
        description={
          pending ? (
            <>
              Cambiar la sesión de <strong>{categoryName}</strong> a{" "}
              <strong>{STATUS_META[pending]}</strong>.
              {isBackward && (
                <span className="block mt-2 text-destructive/80 text-sm">
                  Retroceder puede afectar votos ya registrados.
                </span>
              )}
            </>
          ) : null
        }
        confirmLabel="Confirmar"
        destructive={isBackward}
        onConfirm={() => {
          if (pending) { onStatusChange(session.id, pending); setPending(null); }
        }}
      />
    </>
  );
}

interface Props {
  eventId: string;
}

export default function VotingSessionStatusPanel({ eventId }: Props) {
  const [items, setItems] = useState<{ category: { id: string; name: string }; session: VotingSession }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const catsRes = await categoriesApi.getByEvent(eventId);
        const results = await Promise.all(
          catsRes.data.map(async (cat) => {
            const sessRes = await votingSessionsApi.getByCategory(cat.id);
            return sessRes.data[0] ? { category: cat, session: sessRes.data[0] } : null;
          }),
        );
        setItems(results.filter((r): r is NonNullable<typeof r> => r !== null));
      } catch {
        toast.error("No se pudieron cargar las sesiones de votación.");
      } finally {
        setLoading(false);
      }
    })();
  }, [eventId]);

  const handleStatusChange = async (sessionId: string, newStatus: VotingSessionStatus) => {
    try {
      await votingSessionsApi.updateStatus(sessionId, newStatus);
      setItems((prev) =>
        prev.map((item) =>
          item.session.id === sessionId
            ? { ...item, session: { ...item.session, votingSessionType: newStatus } }
            : item,
        ),
      );
      toast.success("Estado de sesión actualizado.");
    } catch {
      toast.error("No se pudo actualizar el estado.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        No hay sesiones de votación configuradas para este evento.
      </p>
    );
  }

  return (
    <div className="rounded-xl border bg-card px-4 py-1">
      <div className="mx-3 my-4">
        <p className="text-sm font-semibold text-foreground/80 mb-1">Estado de Sesiones de Votación</p>
        <p className="text-xs text-muted-foreground">Haz clic en un paso para cambiar el estado de esa sesión.</p>
      </div>
      {items.map(({ category, session }) => (
        <SessionStatusRow
          key={session.id}
          categoryName={category.name}
          session={session}
          onStatusChange={handleStatusChange}
        />
      ))}
    </div>
  );
}
