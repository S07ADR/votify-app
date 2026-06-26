import { useParams, useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { categoriesApi, eventsApi, votingSessionsApi, rankingsApi, userEventApi, type RankingEntry, type VotingSession } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart2, LayoutDashboard, Trophy, UserPlus } from "lucide-react";
import { getSessionStatusBadge } from "@/utils";
import ProjectsList from "@/features/projects/components/ProjectsList";
import VoteRaceChart from "@/features/voting/components/VoteRaceChart";
import VotePieChart from "@/features/voting/components/VotePieChart";
import CategoryHero from "@/features/events/components/CategoryHero";
import RankingTable from "@/features/events/components/RankingTable";
import InscribeDialog from "@/features/events/components/InscribeDialog";

export default function CategoryDetail() {
  const { eventId, categoryId } = useParams();
  const navigate = useNavigate();
  const [categoryName, setCategoryName] = useState("");
  const [eventName, setEventName] = useState("");
  const [eventStatus, setEventStatus] = useState("");
  const [status, setStatus] = useState(() => getSessionStatusBadge(undefined));
  const [statusLoading, setStatusLoading] = useState(true);
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [inscribeOpen, setInscribeOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  const isAuthenticated = !!localStorage.getItem("auth_token");
  const RESTRICTED_ROLES = ["ADMIN", "SUPERVISOR", "JUROR"];
  const cannotInscribe =
    roleLoading ||
    eventStatus !== "REGISTERING" ||
    (userRole !== null && RESTRICTED_ROLES.includes(userRole));

  useEffect(() => {
    if (!isAuthenticated || !eventId) { setRoleLoading(false); return; }
    userEventApi
      .getMyRole(eventId)
      .then((res) => setUserRole(res.data))
      .catch(() => setUserRole(null))
      .finally(() => setRoleLoading(false));
  }, [eventId, isAuthenticated]);

  useEffect(() => {
    if (!categoryId) return;

    categoriesApi
      .getById(categoryId)
      .then((res) => setCategoryName(res.data.name))
      .catch((err) => console.error("Error fetching category:", err));

    if (eventId) {
      eventsApi
        .getById(eventId)
        .then((res) => { setEventName(res.data.name); setEventStatus(res.data.status); })
        .catch(() => {});
    }

    votingSessionsApi
      .getByCategory(categoryId)
      .then((res) => setStatus(getSessionStatusBadge(res.data[0] as VotingSession | undefined)))
      .catch(() => setStatus(getSessionStatusBadge(undefined)))
      .finally(() => setStatusLoading(false));
  }, [categoryId]);

  const fetchRanking = () => {
    if (!categoryId) return;
    setRankingLoading(true);
    rankingsApi
      .getByCategory(categoryId)
      .then((res) => setRanking(res.data))
      .catch((err) => console.error("Error fetching ranking:", err))
      .finally(() => setRankingLoading(false));
  };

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
              {!eventName ? (
                <Skeleton className="h-4 w-28" />
              ) : (
                <BreadcrumbLink asChild>
                  <Link to={`/eventos/${eventId}`}>{eventName}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {!categoryName ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <BreadcrumbPage>{categoryName}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {isAuthenticated && (
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="default" size="sm" className="gap-2" onClick={() => setInscribeOpen(true)} disabled={cannotInscribe}>
              <UserPlus className="h-3.5 w-3.5" />
              Inscribirse
            </Button>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate(`/profile/dashboard?eventId=${eventId}`)}>
              <LayoutDashboard className="h-3.5 w-3.5" />
              Ir al Dashboard
            </Button>
          </div>
        )}
      </div>

      <InscribeDialog open={inscribeOpen} categoryId={categoryId!} onOpenChange={setInscribeOpen} />

      <CategoryHero categoryName={categoryName} statusText={statusLoading ? "CARGANDO..." : status.text} statusColor={status.color} />

      <div className="flex-1 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <Tabs defaultValue="proyectos" className="w-full" onValueChange={(v) => v === "ranking" && fetchRanking()}>
          <TabsList className="mb-6">
            <TabsTrigger value="proyectos">Proyectos</TabsTrigger>
            <TabsTrigger value="estadisticas" className="gap-2">
              <BarChart2 className="h-3.5 w-3.5" />
              Estadísticas
            </TabsTrigger>
            <TabsTrigger value="ranking" className="gap-2">
              <Trophy className="h-3.5 w-3.5" />
              Ranking
            </TabsTrigger>
          </TabsList>

          <TabsContent value="proyectos">
            <ProjectsList categoryId={categoryId} isActive={status.text === "ACTIVA"} />
          </TabsContent>

          <TabsContent value="estadisticas">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">Estadísticas — {categoryName}</h2>
              <p className="text-muted-foreground mt-1">Distribución de votos entre los proyectos de esta categoría.</p>
            </div>
            <div className="space-y-6">
              <VoteRaceChart categoryId={categoryId} />
              <VotePieChart categoryId={categoryId} />
            </div>
          </TabsContent>

          <TabsContent value="ranking">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className="text-primary border-primary/40 bg-primary/8 font-medium tracking-wide uppercase text-[11px] px-3 py-1 gap-1.5">
                  <Trophy className="h-3 w-3" />
                  Clasificación de Categoría
                </Badge>
              </div>
              <h2 className="text-2xl font-bold">Ranking — {categoryName}</h2>
              <p className="text-muted-foreground mt-1">Proyectos de esta categoría ordenados por su puntuación media ponderada.</p>
            </div>
            <RankingTable
              data={ranking}
              isLoading={rankingLoading}
              emptyMessage="Aún no hay votos registrados en esta categoría."
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
