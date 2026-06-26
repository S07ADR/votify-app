import { useNavigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ExternalLink, Loader2, CalendarX } from "lucide-react";
import { type Event } from "@/services/api";

interface Props {
  events: Event[];
  selectedEventId: string;
  loading: boolean;
  error: string | null;
  onSelect: (id: string) => void;
}

export default function EventSelector({ events, selectedEventId, loading, error, onSelect }: Props) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-sm font-medium shrink-0">Evento:</span>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cargando eventos...
        </div>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : events.length === 0 ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarX className="h-4 w-4 shrink-0" />
          No estás inscrito en ningún evento todavía.
        </div>
      ) : (
        <Select value={selectedEventId} onValueChange={onSelect}>
          <SelectTrigger className="w-72">
            <SelectValue placeholder="Selecciona un evento" />
          </SelectTrigger>
          <SelectContent>
            {events.map((event) => (
              <SelectItem key={event.id} value={event.id}>
                {event.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {selectedEventId && (
        <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate(`/eventos/${selectedEventId}`)}>
          <ExternalLink className="h-3.5 w-3.5" />
          Ver Evento
        </Button>
      )}
    </div>
  );
}
