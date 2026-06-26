import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useVotes } from "@/features/voting/hooks/useVotes";
import { votesApi, votingSessionsApi, projectsApi, categoriesApi, type VotingSession, type Project, type Category } from "@/services/api";
import { decodeJwtEmail } from "@/features/auth/utils";
import ActiveSessionsCard from "./ActiveSessionsCard";
import VoteHistoryCard from "./VoteHistoryCard";

export default function VotesPanel() {
  const currentEmail = decodeJwtEmail(localStorage.getItem("auth_token") ?? "");
  const { data: allVotes, loading: votesLoading } = useVotes(() => votesApi.getFull());
  const votes = currentEmail
    ? allVotes.filter((v) => v.userEmail === currentEmail)
    : [];
  const [sessions, setSessions] = useState<VotingSession[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingRest, setLoadingRest] = useState(true);

  useEffect(() => {
    Promise.all([votingSessionsApi.getAll(), projectsApi.getAll(), categoriesApi.getAll()])
      .then(([sRes, pRes, cRes]) => { setSessions(sRes.data); setProjects(pRes.data); setCategories(cRes.data); })
      .catch((err) => console.error("Error cargando datos:", err))
      .finally(() => setLoadingRest(false));
  }, []);

  if (votesLoading || loadingRest)
    return (
      <div className="flex items-center gap-3 py-12 justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Cargando votaciones...</span>
      </div>
    );

  const now = new Date();
  const activeSessions = sessions.filter((s) => new Date(s.startTime) <= now && new Date(s.endTime) >= now);
  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <ActiveSessionsCard sessions={activeSessions} categoryMap={categoryMap} />
      <VoteHistoryCard votes={votes} projectMap={projectMap} />
    </div>
  );
}
