import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2, User } from "lucide-react";
import { useVotes } from "@/features/voting/hooks/useVotes";
import {
  votesApi,
  categoriesApi,
  type FullVote,
  type Project,
} from "@/services/api";

interface Props {
  eventId: string;
}

export default function SupervisorVotesPanel({ eventId }: Props) {
  const {
    data: votes,
    loading: votesLoading,
    error,
  } = useVotes(() => votesApi.getFullByEvent(eventId));

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  useEffect(() => {
    categoriesApi
      .getByEvent(eventId)
      .then((res) =>
        Promise.all(res.data.map((cat) => categoriesApi.getProjects(cat.id)))
      )
      .then((results) => setProjects(results.flatMap((r) => r.data)))
      .catch((err) => console.error("Error cargando proyectos:", err))
      .finally(() => setProjectsLoading(false));
  }, [eventId]);

  const loading = votesLoading || projectsLoading;

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-12 justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Cargando votos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-destructive py-6 text-center">
        Error al cargar los votos: {error}
      </p>
    );
  }

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p]));

  // Group votes by projectId
  const grouped = votes.reduce<Record<string, FullVote[]>>((acc, vote) => {
    if (!acc[vote.projectId]) acc[vote.projectId] = [];
    acc[vote.projectId].push(vote);
    return acc;
  }, {});

  const projectIds = Object.keys(grouped);

  if (projectIds.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        No hay votos registrados en el sistema.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {projectIds.map((projectId) => {
        const projectVotes = grouped[projectId];
        const project = projectMap[projectId];

        return (
          <Card key={projectId}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  {project?.title ?? "Proyecto desconocido"}
                </CardTitle>
                <Badge variant="secondary">
                  {projectVotes.length} voto
                  {projectVotes.length !== 1 ? "s" : ""}
                </Badge>
              </div>
              {project?.description && (
                <CardDescription className="line-clamp-1">
                  {project.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {projectVotes.map((vote, index) => (
                <div key={vote.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="bg-muted p-1.5 rounded-full shrink-0 mt-0.5">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-none">
                          {vote.userName}
                        </p>
                        {vote.userEmail && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {vote.userEmail}
                          </p>
                        )}
                        {vote.comment && (
                          <p className="text-sm mt-1 line-clamp-2">
                            "{vote.comment}"
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {new Date(vote.createdAt).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                  {index < projectVotes.length - 1 && (
                    <Separator className="mt-3" />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
