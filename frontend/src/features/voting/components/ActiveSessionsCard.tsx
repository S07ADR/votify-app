import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type VotingSession, type Category } from "@/services/api";

interface Props {
  sessions: VotingSession[];
  categoryMap: Record<string, Category>;
}

export default function ActiveSessionsCard({ sessions, categoryMap }: Props) {
  const navigate = useNavigate();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Votaciones Activas</CardTitle>
        <CardDescription>Sesiones donde el periodo de votación está abierto.</CardDescription>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay votaciones activas en este momento.</p>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between pb-2">
                <div>
                  <p className="font-medium text-sm">{categoryMap[session.categoryId]?.name ?? "Sesión de votación"}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cierra:{" "}
                    <span className="text-red-500 font-semibold">
                      {new Date(session.endTime).toLocaleDateString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/eventos/${categoryMap[session.categoryId]?.eventId}/categorias/${session.categoryId}`)}
                >
                  Ir a Votar
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
