import { Badge } from "@/components/ui/badge";
import { CalendarDays, Info } from "lucide-react";
import { type Event } from "@/services/api";
import { formatDateLong } from "@/utils";

interface Props {
  event: Event | null;
  categoryCount: number;
  loading: boolean;
}

export default function EventHero({ event, categoryCount, loading }: Props) {
  return (
    <div className="relative rounded-xl overflow-hidden bg-primary/10 border border-primary/20 p-8 sm:p-12 mb-10 animate-fade-up">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      <div className="relative z-10 max-w-3xl">
        <Badge className="bg-primary/20 text-primary mb-4 hover:bg-primary/30 pointer-events-none">
          Evento Oficial
        </Badge>
        {loading ? (
          <div className="h-12 w-64 bg-primary/10 animate-pulse rounded mb-4" />
        ) : (
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            {event?.name ?? "Evento"}
          </h1>
        )}
        <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
          {event?.description}
        </p>
        {event && (
          <div className="flex items-center font-medium text-sm text-foreground/80 gap-6">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              <span>{formatDateLong(event.startDate)} – {formatDateLong(event.endDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              <span>{categoryCount} categoría{categoryCount !== 1 ? "s" : ""}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
