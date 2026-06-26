import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useVoteData } from "@/features/voting/hooks/useVoteData";

const MEDAL_COLORS = ["#f59e0b", "#94a3b8", "#b45309"];

export default function VoteRaceChart({ categoryId, eventId }: { categoryId?: string; eventId?: string } = {}) {
  const { data, loading } = useVoteData(categoryId, eventId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Carrera de Votos</CardTitle>
        <CardDescription>Proyectos ordenados por número de votos — actualización cada 15s.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Cargando...</span>
          </div>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No hay datos de votos aún.</p>
        ) : (
          <ResponsiveContainer width="100%" height={data.length * 44 + 20}>
            <BarChart
              layout="vertical"
              data={data}
              margin={{ top: 0, right: 32, left: 8, bottom: 0 }}
            >
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={140}
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [value, "Votos"]}
                cursor={{ fill: "hsl(var(--muted))" }}
              />
              <Bar dataKey="votes" radius={[0, 4, 4, 0]} isAnimationActive>
                {data.map((_, i) => (
                  <Cell
                    key={i}
                    fill={i < 3 ? MEDAL_COLORS[i] : "hsl(var(--primary))"}
                    opacity={i < 3 ? 1 : 0.7}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
