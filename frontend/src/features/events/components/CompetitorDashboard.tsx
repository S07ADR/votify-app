import { useCallback, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { userEventApi, type Project } from "@/services/api";
import { useProjectManagement } from "@/features/projects/hooks/useProjectManagement";
import ProjectCard from "@/features/projects/components/ProjectCard";
import MembersDialog from "@/features/projects/components/MembersDialog";
import MaterialsDialog from "@/features/projects/components/MaterialsDialog";
import ProjectFormDialog from "@/features/projects/components/ProjectFormDialog";

interface Props {
  eventId: string;
  eventStatus: string;
}

export default function CompetitorDashboard({ eventId, eventStatus }: Props) {
  const fetchProjects = useCallback(
    () => userEventApi.getMyProjectsForEvent(eventId).then((r) => r.data),
    [eventId]
  );

  const { projects, loading, handleEdit, handleDelete } = useProjectManagement(fetchProjects);

  const [membersTarget, setMembersTarget] = useState<Project | null>(null);
  const [materialsTarget, setMaterialsTarget] = useState<Project | null>(null);
  const [editTarget, setEditTarget] = useState<Project | null>(null);

  if (loading)
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-6">
        <Loader2 className="h-4 w-4 animate-spin" />
        Cargando proyectos...
      </div>
    );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Mis Proyectos</h3>
        <p className="text-sm text-muted-foreground">Proyectos en los que participas en este evento.</p>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No tienes proyectos en este evento todavía.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              badge={project.type}
              onEdit={["REGISTERING", "MODIFYING"].includes(eventStatus) ? () => setEditTarget(project) : undefined}
              onMembers={() => setMembersTarget(project)}
              onMaterials={() => setMaterialsTarget(project)}
              onDelete={() => handleDelete(project.id)}
              showCertificate={eventStatus === "CLOSED"}
            />
          ))}
        </div>
      )}

      {membersTarget && <MembersDialog project={membersTarget} onClose={() => setMembersTarget(null)} />}
      {materialsTarget && <MaterialsDialog project={materialsTarget} onClose={() => setMaterialsTarget(null)} />}
      {editTarget && (
        <ProjectFormDialog
          initialData={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={(data) => handleEdit(editTarget, data).then((ok) => ok && setEditTarget(null))}
        />
      )}
    </div>
  );
}
