import { useState, useEffect } from "react";
import { toast } from "sonner";
import { categoryProjectsApi, votingSessionsApi, scalesApi, projectsApi, authApi } from "@/services/api";

interface VotingConfig {
  votingSessionId: string | null;
  criteria: any[];
  loading: boolean;
  canVote: boolean;
  cantVoteReason: string | null;
}

export function useVotingConfig(isOpen: boolean, projectId: string | undefined): VotingConfig {
  const [votingSessionId, setVotingSessionId] = useState<string | null>(null);
  const [criteria, setCriteria] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [canVote, setCanVote] = useState(true);
  const [cantVoteReason, setCantVoteReason] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !projectId) return;

    setLoading(true);
    setVotingSessionId(null);
    setCriteria([]);
    setCanVote(true);
    setCantVoteReason(null);

    (async () => {
      try {
        const catRes = await categoryProjectsApi.getByProject(projectId);
        if (!catRes.data?.length) throw new Error("Proyecto no tiene categoría");

        const sessionRes = await votingSessionsApi.getByCategory(catRes.data[0].categoryId);
        if (!sessionRes.data?.length) throw new Error("No hay sesión de votación activa");

        const session = sessionRes.data[0];
        const sessionId = session.id;
        setVotingSessionId(sessionId);

        // Gate on stored session status; fall back to timestamps if field absent
        if (session.votingSessionType) {
          if (session.votingSessionType !== "ACTIVE") {
            setCanVote(false);
            setCantVoteReason(
              session.votingSessionType === "PENDING"
                ? "La sesión de votación aún no ha comenzado."
                : "La sesión de votación ha finalizado.",
            );
            setLoading(false);
            return;
          }
        } else {
          const now = new Date();
          const start = new Date(session.startTime);
          const end = new Date(session.endTime);
          if (now < start) {
            setCanVote(false);
            setCantVoteReason("La sesión de votación aún no ha comenzado.");
            setLoading(false);
            return;
          }
          if (now > end) {
            setCanVote(false);
            setCantVoteReason("La sesión de votación ha finalizado.");
            setLoading(false);
            return;
          }
        }

        // Check if user is a member of the project
        const membersRes = await projectsApi.getMembers(projectId);
        const currentEmail = authApi.decodeEmail(localStorage.getItem("auth_token") ?? "");
        const isMember = currentEmail ? membersRes.data.some((u) => u.email?.toLowerCase() === currentEmail.toLowerCase()) : false;

        if (isMember && !session.canVoteOwnProject) {
          setCanVote(false);
          setCantVoteReason("El autovoto no está permitido. No puedes votar por tu propio proyecto.");
          setLoading(false);
          return;
        }

        const scaleRes = await scalesApi.getWithCriteria(sessionId);
        if (scaleRes.data?.length) setCriteria(scaleRes.data[0].criteria ?? []);
      } catch {
        toast.error("Error al cargar la escala de votación.");
      } finally {
        setLoading(false);
      }
    })();
  }, [isOpen, projectId]);

  return { votingSessionId, criteria, loading, canVote, cantVoteReason };
}
