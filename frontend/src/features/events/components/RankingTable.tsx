import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { type RankingEntry } from "@/services/api";
import { scoreColor } from "@/utils";

const medals = ["🥇", "🥈", "🥉"];

interface Props {
  data: RankingEntry[];
  isLoading: boolean;
  emptyMessage?: string;
}

export default function RankingTable({
  data,
  isLoading,
  emptyMessage = "Aún no hay votos registrados para calcular el ranking.",
}: Props) {
  if (isLoading)
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );

  if (data.length === 0)
    return (
      <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border">
        <p>{emptyMessage}</p>
      </div>
    );

  return (
    <Card className="border-border/50 overflow-hidden shadow-lg">
      <CardHeader className="py-3 px-6 border-b border-border/40 bg-muted/20">
        <div className="grid grid-cols-[3rem_1fr_4rem_5rem] text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          <span>Pos.</span>
          <span>Proyecto</span>
          <span className="text-center">Votos</span>
          <span className="text-right">Score</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {data.map((project, index) => (
          <div
            key={project.projectId}
            className={`relative grid grid-cols-[3rem_1fr_4rem_5rem] items-center gap-2 px-6 py-5 transition-colors hover:bg-muted/20 overflow-hidden ${
              index !== data.length - 1 ? "border-b border-border/30" : ""
            } ${index === 0 ? "bg-primary/[0.04]" : ""}`}
          >
            <span className="absolute right-20 top-1/2 -translate-y-1/2 text-[5.5rem] font-black leading-none select-none pointer-events-none text-foreground/[0.04]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-xl leading-none relative z-10">
              {medals[index] ?? (
                <span className="text-sm font-bold text-muted-foreground tabular-nums pl-1">
                  {index + 1}
                </span>
              )}
            </span>
            <div className="flex items-center gap-3 min-w-0 relative z-10">
              <span className="font-semibold truncate text-[15px]">{project.title}</span>
            </div>
            <div className="text-center relative z-10">
              <span className="text-sm text-muted-foreground tabular-nums">{project.voteCount}</span>
            </div>
            <div className="text-right relative z-10">
              <span className={`text-xl font-extrabold tabular-nums ${scoreColor(project.score)}`}>
                {project.score.toFixed(2)}
              </span>
              <span className="text-xs text-muted-foreground/60">/10</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
