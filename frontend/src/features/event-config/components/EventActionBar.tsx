import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, Trash2 } from "lucide-react";
import { useState } from "react";

interface Props {
  isEditMode: boolean;
  isSaving: boolean;
  isLoading: boolean;
  eventName: string;
  onSave: () => void;
  onDelete?: () => void;
}

export default function EventActionBar({
  isEditMode, isSaving, isLoading, eventName, onSave, onDelete,
}: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const isBlocked = isSaving || isLoading;

  return (
    <>
      <div className="sticky bottom-0 bg-background/80 backdrop-blur-md p-4 border-t flex justify-between items-center gap-3 -mx-2">
        {isEditMode && onDelete && (
          <Button
            variant="destructive"
            size="lg"
            className="gap-2"
            onClick={() => setShowConfirm(true)}
            disabled={isBlocked}
          >
            <Trash2 className="h-4 w-4" />
            Eliminar Evento
          </Button>
        )}
        <Button
          size="lg"
          className="w-full sm:w-auto px-8 gap-2 ml-auto"
          onClick={onSave}
          disabled={isBlocked}
        >
          {isBlocked && <Loader2 className="h-5 w-5 animate-spin" />}
          {isSaving ? "Guardando…" : isLoading ? "Cargando…" : isEditMode ? "Guardar Cambios" : "Crear Evento"}
        </Button>
      </div>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar evento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el evento{" "}
              <strong className="text-foreground">{eventName}</strong> de forma permanente. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={onDelete}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
