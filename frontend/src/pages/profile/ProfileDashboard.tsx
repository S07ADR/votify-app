import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart2, CalendarX, Loader2 } from "lucide-react";
import { userEventApi, type Event, type EventStatus } from "@/services/api";
import VoteRaceChart from "@/features/voting/components/VoteRaceChart";
import VotePieChart from "@/features/voting/components/VotePieChart";
import EventSelector from "@/features/events/components/EventSelector";
import DashboardContent, { type Role } from "@/features/events/components/DashboardContent";

export default function ProfileDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedEventId = searchParams.get("eventId") ?? "";

  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [errorEvents, setErrorEvents] = useState<string | null>(null);

  const [role, setRole] = useState<Role | null>(null);
  const [loadingRole, setLoadingRole] = useState(false);
  const [errorRole, setErrorRole] = useState<string | null>(null);

  const fetchEvents = () => {
    setLoadingEvents(true);
    userEventApi
      .getMyEvents()
      .then((res: { data: Event[] }) => setEvents(res.data))
      .catch(() => setErrorEvents("No se pudieron cargar los eventos."))
      .finally(() => setLoadingEvents(false));
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEventId && !loadingEvents && events.length > 0 && !events.find((e) => e.id === selectedEventId)) {
      fetchEvents();
    }
  }, [selectedEventId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedEventId) { setRole(null); setErrorRole(null); return; }
    setLoadingRole(true);
    setRole(null);
    setErrorRole(null);
    userEventApi
      .getMyRole(selectedEventId)
      .then((res) => setRole(res.data as Role))
      .catch(() => setErrorRole("No tienes rol asignado en este evento."))
      .finally(() => setLoadingRole(false));
  }, [selectedEventId]);

  const selectedEvent = events.find((e) => e.id === selectedEventId);

  const handleEventDeleted = () => {
    setSearchParams({}, { replace: true });
    setEvents((prev) => prev.filter((e) => e.id !== selectedEventId));
  };

  const handleStatusChange = (newStatus: EventStatus) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === selectedEventId ? { ...e, status: newStatus } : e)),
    );
  };

  return (
    <div className="space-y-6">
      <EventSelector
        events={events}
        selectedEventId={selectedEventId}
        loading={loadingEvents}
        error={errorEvents}
        onSelect={(id) => setSearchParams({ eventId: id })}
      />

      {!loadingEvents && !errorEvents && events.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-muted-foreground/25 bg-muted/20 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <CalendarX className="h-7 w-7 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-medium">Sin eventos disponibles</p>
            <p className="text-sm text-muted-foreground max-w-xs">
              Aún no participas en ningún evento. Explora los eventos disponibles e inscríbete en uno.
            </p>
          </div>
          <a href="/" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Explorar eventos
          </a>
        </div>
      ) : !selectedEvent ? (
        <p className="text-sm text-muted-foreground py-4">Selecciona un evento para ver tu dashboard.</p>
      ) : loadingRole ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cargando rol...
        </div>
      ) : errorRole ? (
        <Card>
          <CardHeader>
            <CardTitle>Sin acceso</CardTitle>
            <CardDescription>{errorRole}</CardDescription>
          </CardHeader>
        </Card>
      ) : role ? (
        <Tabs defaultValue="general">
          <TabsList className="mb-6">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="estadisticas" className="gap-2">
              <BarChart2 className="h-3.5 w-3.5" />
              Estadísticas
            </TabsTrigger>
          </TabsList>
          <TabsContent value="general">
            <DashboardContent
              key={selectedEvent.id}
              role={role}
              eventId={selectedEvent.id}
              eventStatus={selectedEvent.status}
              onEventDeleted={handleEventDeleted}
              onStatusChange={handleStatusChange}
            />
          </TabsContent>
          <TabsContent value="estadisticas">
            <div className="space-y-6">
              <VoteRaceChart eventId={selectedEvent.id} />
              <VotePieChart eventId={selectedEvent.id} />
            </div>
          </TabsContent>
        </Tabs>
      ) : null}
    </div>
  );
}
