import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2 } from "lucide-react";
import { type FullVote, type Project } from "@/services/api";

interface Props {
  votes: FullVote[];
  projectMap: Record<string, Project>;
}

export default function VoteHistoryCard({ votes, projectMap }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Votos</CardTitle>
        <CardDescription>Los votos que has emitido.</CardDescription>
      </CardHeader>
      <CardContent>
        {votes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no has emitido ningún voto.</p>
        ) : (
          <div className="space-y-4">
            {[...votes].reverse().map((vote, index) => (
              <div key={vote.id}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-500/10 p-2 rounded-full">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{projectMap[vote.projectId]?.title ?? "Proyecto desconocido"}</p>
                      {vote.comment && (
                        <p className="text-xs text-muted-foreground line-clamp-1">"{vote.comment}"</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(vote.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                  </span>
                </div>
                {index < votes.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
