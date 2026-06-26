import { useState } from "react";
import type { MutableRefObject } from "react";
import { toast } from "sonner";
import { eventsApi } from "@/services/api";
import { EventSaveContext } from "../strategies/EventSaveContext";
import { CreateEventStrategy } from "../strategies/CreateEventStrategy";
import { EditEventStrategy } from "../strategies/EditEventStrategy";
import type { DbCategory } from "../utils";
import type { UseEventFormState } from "./useEventFormState";

interface UseEventActionsProps {
  isEditMode: boolean;
  eventId?: string;
  formState: UseEventFormState;
  snapshotRef: MutableRefObject<DbCategory[]>;
  reload: (eid: string) => Promise<void>;
  onSuccess?: (eventId: string) => void;
  onSaved?: () => void;
  onDelete?: () => void;
}

export function useEventActions({
  isEditMode,
  eventId,
  formState,
  snapshotRef,
  reload,
  onSuccess,
  onSaved,
  onDelete,
}: UseEventActionsProps) {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!formState.name.trim()) {
      toast.error("El nombre del evento es obligatorio.");
      return;
    }

    setIsSaving(true);
    try {
      const context = new EventSaveContext(formState, eventId, snapshotRef.current);
      context.setStrategy(
        isEditMode && eventId ? new EditEventStrategy() : new CreateEventStrategy(),
      );

      const savedEventId = await context.executeStrategy();

      if (isEditMode) {
        toast.success("¡Cambios guardados correctamente!");
        await reload(savedEventId);
        onSaved?.();
      } else {
        toast.success("¡Evento creado correctamente!");
        onSuccess?.(savedEventId);
      }
    } catch (err: any) {
      toast.error(`No es posible ${isEditMode ? 'guardar' : 'crear'} el evento: ${err.message}`, { duration: 15000 });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!eventId) return;
    setIsSaving(true);
    try {
      await eventsApi.delete(eventId);
      toast.success("Evento eliminado.");
      onDelete?.();
    } catch {
      toast.error("Error al eliminar el evento.");
    } finally {
      setIsSaving(false);
    }
  };

  return { isSaving, handleSave, handleDelete };
}
