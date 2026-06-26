import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import HelpTooltip from "./HelpTooltip";
import type { UseEventFormState } from "../hooks/useEventFormState";

interface Props {
  formState: UseEventFormState;
  isEditMode: boolean;
  disabled: boolean;
}

export default function EventDetailsForm({ formState, disabled }: Props) {
  return (
    <div className="space-y-4 bg-muted/10 p-5 rounded-xl border">
      <h3 className="font-semibold text-lg">Detalles del Evento</h3>

      <div className="space-y-2">
        <Label className="flex items-center gap-1">
          Nombre del Evento <span className="text-destructive">*</span>
          <HelpTooltip text="El nombre que identificará tu evento en toda la plataforma. Debe ser claro y descriptivo." />
        </Label>
        <Input
          placeholder="Ej: Hackathon Innovación 2026"
          value={formState.name}
          onChange={(e) => formState.setName(e.target.value)}
          disabled={disabled}
        />
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-1">
          Descripción
          <span className="text-xs text-muted-foreground ml-1">(Opcional)</span>
          <HelpTooltip text="Un texto breve explicando el objetivo o temática del evento. Los participantes lo verán al inscribirse." />
        </Label>
        <Textarea
          placeholder="Describe brevemente el objetivo del evento..."
          value={formState.description}
          onChange={(e) => formState.setDescription(e.target.value)}
          className="resize-none"
          rows={3}
          disabled={disabled}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            Fecha de inicio <span className="text-destructive">*</span>
            <HelpTooltip text="Fecha y hora en que comienza oficialmente el evento." />
          </Label>
          <Input
            type="datetime-local"
            value={formState.startDate}
            onChange={(e) => formState.setStartDate(e.target.value)}
            disabled={disabled}
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            Fecha de fin <span className="text-destructive">*</span>
            <HelpTooltip text="Límite máximo del evento. Las votaciones no pueden extenderse más allá de esta fecha." />
          </Label>
          <Input
            type="datetime-local"
            value={formState.endDate}
            onChange={(e) => formState.setEndDate(e.target.value)}
            disabled={disabled}
          />
        </div>
      </div>

    </div>
  );
}
