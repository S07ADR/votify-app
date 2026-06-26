import { useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { eventsApi, type EventStatus, EVENT_STATUS_ORDER } from "@/services/api";

const STATUS_META: Record<EventStatus, { label: string; sublabel: string }> = {
  DRAFT:       { label: "Borrador",      sublabel: "Solo admins"  },
  PUBLISHED:   { label: "Publicado",     sublabel: "Visible"      },
  REGISTERING: { label: "Inscripciones", sublabel: "Abierto"      },
  MODIFYING:   { label: "Modificación",  sublabel: "Ajustes"      },
  ACTIVE:      { label: "Activo",        sublabel: "En curso"     },
  VOTING:      { label: "Votación",      sublabel: "Votar"        },
  AWARDING:    { label: "Premiación",    sublabel: "Resultados"   },
  CLOSED:      { label: "Cerrado",       sublabel: "Finalizado"   },
};

interface Props {
  eventId: string;
  currentStatus: EventStatus;
  onStatusChange: (newStatus: EventStatus) => void;
}

export default function EventStatusStepper({ eventId, currentStatus, onStatusChange }: Props) {
  const [pending, setPending] = useState<EventStatus | null>(null);
  const [saving, setSaving] = useState(false);

  const currentIndex = EVENT_STATUS_ORDER.indexOf(currentStatus);
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === EVENT_STATUS_ORDER.length - 1;
  const pendingIndex = pending !== null ? EVENT_STATUS_ORDER.indexOf(pending) : -1;
  const isBackward = pendingIndex < currentIndex;

  const confirm = async () => {
    if (!pending) return;
    setSaving(true);
    try {
      const res = isBackward
        ? await eventsApi.revertStatus(eventId)
        : await eventsApi.updateStatus(eventId);
      onStatusChange(res.data.status);
      toast.success(`Estado actualizado a "${STATUS_META[res.data.status].label}"`);
    } catch {
      toast.error("No se pudo actualizar el estado del evento.");
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  return (
    <>
      <div className="rounded-xl border bg-card p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground/80">Estado del Evento</span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPending(EVENT_STATUS_ORDER[currentIndex - 1])}
              disabled={isFirst || saving}
              className="gap-1.5 h-8"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Retroceder
            </Button>
            <Button
              size="sm"
              onClick={() => setPending(EVENT_STATUS_ORDER[currentIndex + 1])}
              disabled={isLast || saving}
              className="gap-1.5 h-8"
            >
              Avanzar
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <nav aria-label="Estado del evento">
          <ol className="flex items-start w-full">
            {EVENT_STATUS_ORDER.map((status, index) => {
              const isCompleted = index < currentIndex;
              const isCurrent = index === currentIndex;
              const meta = STATUS_META[status];

              return (
                <li key={status} className="flex-1 flex items-start min-w-0">
                  <div className="flex flex-col items-center gap-2 w-full min-w-[56px]">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-200 shrink-0",
                        isCompleted && "bg-primary border-primary text-primary-foreground",
                        isCurrent && "bg-background border-primary text-primary ring-4 ring-primary/20",
                        !isCompleted && !isCurrent && "bg-muted border-muted-foreground/30 text-muted-foreground",
                      )}
                    >
                      {isCompleted ? <Check className="h-4.5 w-4.5" /> : index + 1}
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span
                        className={cn(
                          "text-xs font-medium leading-tight",
                          isCurrent ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[10px] text-muted-foreground hidden lg:block leading-tight">
                        {meta.sublabel}
                      </span>
                    </div>
                  </div>
                  {index < EVENT_STATUS_ORDER.length - 1 && (
                    <div
                      className={cn(
                        "flex-1 h-[2px] mt-[19px] mx-2 transition-colors duration-200 min-w-[6px]",
                        index < currentIndex ? "bg-primary" : "bg-border",
                      )}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={isBackward ? "¿Retroceder estado?" : "¿Avanzar estado?"}
        description={
          pending ? (
            <>
              {isBackward ? "Estás retrocediendo el evento de " : "Estás avanzando el evento de "}
              <strong>{STATUS_META[currentStatus].label}</strong>
              {" a "}
              <strong>{STATUS_META[pending].label}</strong>.
              {isBackward && (
                <span className="block mt-2 text-destructive/80 text-sm">
                  Retroceder puede afectar a usuarios que ya interactuaron con este evento.
                </span>
              )}
            </>
          ) : null
        }
        confirmLabel={isBackward ? "Sí, retroceder" : "Sí, avanzar"}
        destructive={isBackward}
        onConfirm={confirm}
      />
    </>
  );
}
