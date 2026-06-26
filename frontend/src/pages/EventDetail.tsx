import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2, LayoutDashboard, Trophy } from "lucide-react";
import VoteRaceChart from "@/features/voting/components/VoteRaceChart";
import VotePieChart from "@/features/voting/components/VotePieChart";
import EventHero from "@/features/events/components/EventHero";
import CategoryGroup from "@/features/events/components/CategoryGroup";
import RankingTable from "@/features/events/components/RankingTable";
import {
  eventsApi, categoriesApi, votingSessionsApi, rankingsApi,
  type Event, type Category, type VotingSession, type RankingEntry,
} from "@/services/api";
import { getCategoryStatus } from "@/utils";

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [votingSessions, setVotingSessions] = useState<VotingSession[]>([]);
  const [globalRanking, setGlobalRanking] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventRes, categoriesRes, sessionsRes] = await Promise.all([
          eventsApi.getById(id!),
          categoriesApi.getAll(),
          votingSessionsApi.getAll(),
        ]);
        setEvent(eventRes.data);
        setCategories(categoriesRes.data.filter((c) => c.eventId === id));
        setVotingSessions(sessionsRes.data);
        setError(null);
      } catch {
        setError("Error al cargar los datos del evento. Por favor, inténtalo de nuevo.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const fetchGlobalRanking = () => {
    if (!id) return;
    setRankingLoading(true);
    rankingsApi
      .getGlobal(id)
      .then((res) => setGlobalRanking(res.data))
      .catch((err) => console.error("Error fetching global ranking:", err))
      .finally(() => setRankingLoading(false));
  };

  const categoriesWithStatus = categories.map((cat) => ({
    ...cat,
    statusInfo: getCategoryStatus(cat.id, votingSessions),
  }));

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Inicio</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {loading ? (
                <Skeleton className="h-4 w-32" />
              ) : (
                <BreadcrumbPage>{event?.name ?? "Evento"}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {localStorage.getItem("auth_token") && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2 ml-auto"
            onClick={() => navigate(`/profile/dashboard?eventId=${id}`)}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Ir al Dashboard
          </Button>
        )}
      </div>

      <EventHero event={event} categoryCount={categories.length} loading={loading} />

      <div className="flex-1 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <Tabs defaultValue="categorias" className="w-full" onValueChange={(v) => v === "ranking" && fetchGlobalRanking()}>
          <TabsList className="mb-6">
            <TabsTrigger value="categorias">Categorías</TabsTrigger>
            <TabsTrigger value="estadisticas" className="gap-2">
              <BarChart2 className="h-3.5 w-3.5" />
              Estadísticas
            </TabsTrigger>
            <TabsTrigger value="ranking" className="gap-2">
              <Trophy className="h-3.5 w-3.5" />
              Ranking Global
            </TabsTrigger>
          </TabsList>

          <TabsContent value="categorias">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">Categorías del Evento</h2>
              <p className="text-muted-foreground mt-1">Explora los proyectos de cada categoría y emite tu voto.</p>
            </div>
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : error ? (
              <div className="text-center py-12 text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
                <p>{error}</p>
                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>Reintentar</Button>
              </div>
            ) : categoriesWithStatus.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border">
                <p>No hay categorías registradas para este evento.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <CategoryGroup title="Activas" categories={categoriesWithStatus.filter((c) => c.statusInfo.text === "Activo")} eventId={id!} />
                <CategoryGroup title="En espera" categories={categoriesWithStatus.filter((c) => c.statusInfo.text === "En Preparación" || c.statusInfo.text === "En espera")} eventId={id!} />
                <CategoryGroup title="Finalizadas" categories={categoriesWithStatus.filter((c) => c.statusInfo.text === "Finalizado")} eventId={id!} />
              </div>
            )}
          </TabsContent>

          <TabsContent value="estadisticas">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">Estadísticas del Evento</h2>
              <p className="text-muted-foreground mt-1">Distribución de votos entre todos los proyectos del evento.</p>
            </div>
            <div className="space-y-6">
              <VoteRaceChart eventId={id} />
              <VotePieChart eventId={id} />
            </div>
          </TabsContent>

          <TabsContent value="ranking">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className="text-primary border-primary/40 bg-primary/8 font-medium tracking-wide uppercase text-[11px] px-3 py-1 gap-1.5">
                  <Trophy className="h-3 w-3" />
                  Clasificación Global
                </Badge>
              </div>
              <h2 className="text-2xl font-bold">Ranking del Evento</h2>
              <p className="text-muted-foreground mt-1">Todos los proyectos del evento ordenados por su puntuación media ponderada.</p>
            </div>
            <RankingTable data={globalRanking} isLoading={rankingLoading} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
