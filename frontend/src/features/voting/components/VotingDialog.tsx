import { useState } from "react";
import { toast } from "sonner";
import { useLocation, useSearchParams } from "react-router-dom";
import { votesApi } from "@/services/api";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, LogIn } from "lucide-react";
import { useVotingConfig } from "../hooks/useVotingConfig";
import VoteForm from "./VoteForm";
import ConfirmVoteAlert from "./ConfirmVoteAlert";
import { Project } from "@/features/projects/components/ProjectsList";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
};

export default function VotingDialog({ isOpen, onClose, project }: Props) {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();

  const [comment, setComment] = useState("");
  const [criterionValues, setCriterionValues] = useState<Record<string, string>>({});
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);

  // Hook must be called unconditionally — pass isOpen=false when not authenticated
  const { votingSessionId, criteria, loading, canVote, cantVoteReason } = useVotingConfig(isOpen && isAuthenticated, project?.id);

  if (isOpen && !isAuthenticated) {
    return (
      <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <LogIn className="h-5 w-5 text-primary" />
              Inicia sesión para votar
            </AlertDialogTitle>
            <AlertDialogDescription>
              Para poder votar por un proyecto necesitas tener una cuenta e iniciar sesión.
              ¿Deseas iniciar sesión ahora?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onClose}>No, gracias</AlertDialogCancel>
            <AlertDialogAction
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => {
                onClose();
                setSearchParams({ auth: "login", returnTo: location.pathname });
              }}
            >
              Sí, iniciar sesión
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (criteria.some((c) => !criterionValues[c.id] || isNaN(parseFloat(criterionValues[c.id])))) {
      toast.error("Por favor completa todos los criterios con valores numéricos válidos.");
      return;
    }
    if (!comment.trim()) {
      toast.error("Por favor ingresa un comentario con al menos un carácter.");
      return;
    }
    setShowConfirmAlert(true);
  };

  const handleConfirmVote = async () => {
    if (!project || !votingSessionId) return;
    setShowConfirmAlert(false);

    const votePromise = votesApi.submit({
      projectId: project.id,
      votingSessionId,
      comment,
      criterionValues: criteria.map((c) => ({
        criterionId: c.id,
        numericValue: parseFloat(criterionValues[c.id]),
      })),
    });

    toast.promise(votePromise, {
      loading: "Registrando tu voto...",
      success: () => <span className="text-black font-normal">🎉 Has votado exitosamente.</span>,
      error: (err: any) => `No es posible registrar el voto: ${err.message}`,
    });

    try {
      await votePromise;
      setComment("");
      setCriterionValues({});
      onClose();
    } catch {
      // toast.promise already shows the error
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Vota por el proyecto</DialogTitle>
            <DialogDescription>
              Estás a punto de valorar:{" "}
              <strong className="text-foreground">{project?.title}</strong>.
            </DialogDescription>
          </DialogHeader>

          {loading ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
              <span>Cargando criterios de votación...</span>
            </div>
          ) : !canVote ? (
            <div className="flex flex-col items-center justify-center py-8 text-center px-4">
              <div className="bg-destructive/10 text-destructive p-4 rounded-lg border border-destructive/20 mb-6">
                 {cantVoteReason}
              </div>
              <button
                type="button"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                onClick={onClose}
              >
                Entendido
              </button>
            </div>
          ) : (
            <VoteForm
              criteria={criteria}
              criterionValues={criterionValues}
              comment={comment}
              onCriterionChange={(id, val) => setCriterionValues((prev) => ({ ...prev, [id]: val }))}
              onCommentChange={setComment}
              onCancel={onClose}
              onSubmit={handleSubmit}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmVoteAlert
        showConfirmAlert={showConfirmAlert}
        setShowConfirmAlert={setShowConfirmAlert}
        projectTitle={project?.title ?? ""}
        comment={comment}
        handleConfirmVote={handleConfirmVote}
      />
    </>
  );
}
