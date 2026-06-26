import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useVoteData } from "@/features/voting/hooks/useVoteData";

const PIE_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316",
  "#eab308", "#22c55e", "#14b8a6", "#3b82f6", "#06b6d4",
];

export default function VotePieChart({ categoryId, eventId }: { categoryId?: string; eventId?: string } = {}) {
  const { data, loading } = useVoteData(categoryId, eventId);
  const nonZero = data.filter((d) => d.votes > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribución de Votos</CardTitle>
        <CardDescription>Proporción de votos por proyecto.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Cargando...</span>
          </div>
        ) : nonZero.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No hay votos registrados aún.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="votes"
                nameKey="name"
                cx="50%"
                cy="45%"
                outerRadius={100}
                isAnimationActive
                label={({ percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {nonZero.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend
                iconType="circle"
                iconSize={10}
                formatter={(value) => (
                  <span className="text-xs text-foreground">{value}</span>
                )}
              />
              <Tooltip formatter={(value) => [value, "Votos"]} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
