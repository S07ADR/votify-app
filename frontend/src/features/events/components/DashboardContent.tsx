import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EventConfigPanel from "@/features/event-config/components/EventConfigPanel";
import SupervisorVotesPanel from "@/features/voting/components/SupervisorVotesPanel";
import PublicDashboard from "@/features/voting/components/PublicDashboard";
import ProjectManagementPanel from "@/features/projects/components/ProjectManagementPanel";
import CompetitorDashboard from "./CompetitorDashboard";
import JuradoPanel from "./JuradoPanel";
import EventStatusStepper from "./EventStatusStepper";
import VotingSessionStatusPanel from "./VotingSessionStatusPanel";
import type { EventStatus } from "@/services/api";

export type Role = "ADMIN" | "JUROR" | "COMPETITOR" | "PUBLIC" | "SUPERVISOR" | "SUPERUSER";

interface Props {
  role: Role;
  eventId: string;
  eventStatus: EventStatus;
  onEventDeleted: () => void;
  onStatusChange?: (newStatus: EventStatus) => void;
}

export default function DashboardContent({ role, eventId, eventStatus, onEventDeleted, onStatusChange }: Props) {
  switch (role) {
    case "PUBLIC":
    case "JUROR":
      return <PublicDashboard eventId={eventId} />;

    case "SUPERVISOR":
      return <SupervisorVotesPanel eventId={eventId} />;

    case "COMPETITOR":
      return <CompetitorDashboard eventId={eventId} eventStatus={eventStatus} />;

    case "ADMIN": {
      const [sessionsKey, setSessionsKey] = useState(0);
      return (
        <div className="space-y-6">
          <EventStatusStepper
            eventId={eventId}
            currentStatus={eventStatus}
            onStatusChange={onStatusChange ?? (() => {})}
          />
          <Tabs defaultValue="config">
            <TabsList className="mb-6">
              <TabsTrigger value="config">Configuración</TabsTrigger>
              <TabsTrigger value="projects">Proyectos</TabsTrigger>
              <TabsTrigger value="jurado">Jurado</TabsTrigger>
              <TabsTrigger value="sesiones">Votaciones</TabsTrigger>
            </TabsList>
            <TabsContent value="config">
              <EventConfigPanel isEditMode eventId={eventId} onDelete={onEventDeleted} sectionFilter="details" />
            </TabsContent>
            <TabsContent value="projects">
              <ProjectManagementPanel eventId={eventId} eventStatus={eventStatus} />
            </TabsContent>
            <TabsContent value="jurado">
              <JuradoPanel eventId={eventId} />
            </TabsContent>
            <TabsContent value="sesiones">
              <div className="space-y-6">
                <VotingSessionStatusPanel key={sessionsKey} eventId={eventId} />
                <EventConfigPanel isEditMode eventId={eventId} sectionFilter="categories" onSaved={() => setSessionsKey(k => k + 1)} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      );
    }

    case "SUPERUSER": {
      const [sessionsKey, setSessionsKey] = useState(0);
      return (
        <div className="space-y-6">
          <EventStatusStepper
            eventId={eventId}
            currentStatus={eventStatus}
            onStatusChange={onStatusChange ?? (() => {})}
          />
          <Tabs defaultValue="overview">
            <TabsList className="mb-6">
              <TabsTrigger value="overview">Vista General</TabsTrigger>
              <TabsTrigger value="config">Configuración</TabsTrigger>
              <TabsTrigger value="projects">Proyectos</TabsTrigger>
              <TabsTrigger value="sesiones">Votaciones</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <div className="space-y-8">
                <PublicDashboard eventId={eventId} />
                <SupervisorVotesPanel eventId={eventId} />
              </div>
            </TabsContent>
            <TabsContent value="config">
              <EventConfigPanel isEditMode eventId={eventId} onDelete={onEventDeleted} sectionFilter="details" />
            </TabsContent>
            <TabsContent value="projects">
              <ProjectManagementPanel eventId={eventId} eventStatus={eventStatus} />
            </TabsContent>
            <TabsContent value="sesiones">
              <div className="space-y-6">
                <VotingSessionStatusPanel key={sessionsKey} eventId={eventId} />
                <EventConfigPanel isEditMode eventId={eventId} sectionFilter="categories" onSaved={() => setSessionsKey(k => k + 1)} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      );
    }

    default:
      return null;
  }
}
