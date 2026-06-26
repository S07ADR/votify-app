import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FolderOpen, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  type Category, type CategoryProject, type Project,
  categoriesApi, categoryProjectsApi, projectsApi,
} from "@/services/api";
import { useProjectManagement, type ProjectWithCategory } from "../hooks/useProjectManagement";
import ProjectCard from "./ProjectCard";
import MembersDialog from "./MembersDialog";
import MaterialsDialog from "./MaterialsDialog";
import ProjectFormDialog from "./ProjectFormDialog";

export default function ProjectManagementPanel({ eventId, eventStatus }: { eventId: string; eventStatus: string }) {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    categoriesApi.getByEvent(eventId).then((res) => setCategories(res.data)).catch(() => {});
  }, [eventId]);

  const fetchProjects = useCallback(async (): Promise<ProjectWithCategory[]> => {
    const [projectsRes, catProjectsRes, categoriesRes] = await Promise.all([
      projectsApi.getAll(),
      categoryProjectsApi.getAll(),
      categoriesApi.getByEvent(eventId),
    ]);
    const eventCategoryIds = new Set((categoriesRes.data as Category[]).map((c) => c.id));
    const catProjectMap = new Map<string, string>();
    (catProjectsRes.data as CategoryProject[]).forEach((cp) => {
      if (eventCategoryIds.has(cp.categoryId)) catProjectMap.set(cp.projectId, cp.categoryId);
    });
    return (projectsRes.data as Project[])
      .filter((p) => catProjectMap.has(p.id))
      .map((p) => ({ ...p, categoryId: catProjectMap.get(p.id)! }));
  }, [eventId]);

  const { projects, loading, handleEdit, handleDelete, reload } = useProjectManagement(fetchProjects);

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formTarget, setFormTarget] = useState<ProjectWithCategory | "new" | null>(null);
  const [membersTarget, setMembersTarget] = useState<ProjectWithCategory | null>(null);
  const [materialsTarget, setMaterialsTarget] = useState<ProjectWithCategory | null>(null);

  const getCategoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
  const filtered = categoryFilter === "all" ? projects : projects.filter((p) => p.categoryId === categoryFilter);

  const handleCreate = async (data: { title: string; description: string; categoryId: string }): Promise<boolean> => {
    try {
      await projectsApi.create({ title: data.title, description: data.description, categoryId: data.categoryId });
      toast.success("Proyecto creado.");
      await reload();
      return true;
    } catch (err: any) {
      toast.error(err.message || "Error al crear el proyecto.");
      return false;
    }
  };

  const handleAdminEdit = async (project: ProjectWithCategory, data: { title: string; description: string; categoryId: string }): Promise<boolean> => {
    const ok = await handleEdit(project, data);
    if (ok && data.categoryId !== project.categoryId) {
      try {
        const existing = await categoryProjectsApi.getByProject(project.id);
        await Promise.all(existing.data.map((cp) => categoryProjectsApi.delete(cp.id)));
        await categoryProjectsApi.create(project.id, data.categoryId);
        await reload();
      } catch (err: any) {
        toast.error(err.message || "Error al actualizar la categoría.");
        return false;
      }
    }
    return ok;
  };

  if (loading)
    return <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">Cargando proyectos...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium shrink-0">Categoría:</span>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button className="gap-2" onClick={() => setFormTarget("new")}>
          <Plus className="h-4 w-4" /> Nuevo Proyecto
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border/60 rounded-xl">
          <FolderOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No hay proyectos en esta categoría.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setFormTarget("new")}>Crear el primero</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              badge={getCategoryName(project.categoryId)}
              onEdit={() => setFormTarget(project)}
              onDelete={() => handleDelete(project.id)}
              onMembers={() => setMembersTarget(project)}
              onMaterials={() => setMaterialsTarget(project)}
              showCertificate={eventStatus === "CLOSED"}
            />
          ))}
        </div>
      )}

      {formTarget !== null && (
        <ProjectFormDialog
          categories={categories}
          initialData={formTarget === "new" ? undefined : formTarget}
          onClose={() => setFormTarget(null)}
          onSave={(data) => {
            const action = formTarget === "new"
              ? handleCreate(data)
              : handleAdminEdit(formTarget as ProjectWithCategory, data);
            action.then((ok) => ok && setFormTarget(null));
          }}
        />
      )}
      {membersTarget && <MembersDialog project={membersTarget} onClose={() => setMembersTarget(null)} />}
      {materialsTarget && <MaterialsDialog project={materialsTarget} onClose={() => setMaterialsTarget(null)} />}
    </div>
  );
}
