import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnonymousVote, Project } from "@/services/api";

export default function VoteCountList({
  votes,
  projects,
}: {
  votes: AnonymousVote[];
  projects: Project[];
}) {
  const voteCounts = projects
    .map((p) => ({
      project: p,
      count: votes.filter((v) => v.projectId === p.id).length,
    }))
    .sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...voteCounts.map((v) => v.count), 1);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Votos por Proyecto</CardTitle>
        <CardDescription>Distribución total de votos entre proyectos.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {voteCounts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay votos registrados.</p>
        ) : (
          voteCounts.map(({ project, count }) => (
            <div key={project.id} className="flex items-center gap-3">
              <span className="w-44 text-sm truncate shrink-0">{project.title}</span>
              <div className="flex-1 bg-muted rounded-full h-2">
                <div
                  className="bg-primary rounded-full h-2 transition-all duration-500"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
              <span className="text-sm font-bold w-6 text-right shrink-0">{count}</span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
