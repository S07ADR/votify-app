import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { type Project, projectsApi } from "@/services/api";

export type ProjectWithCategory = Project & { categoryId: string };

export function useProjectManagement<T extends Project>(fetchProjects: () => Promise<T[]>) {
  const [projects, setProjects] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRef = useRef(fetchProjects);
  fetchRef.current = fetchProjects;

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setProjects(await fetchRef.current());
    } catch (err: any) {
      toast.error(`No es posible cargar los proyectos: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const handleEdit = async (project: Project, data: { title: string; description: string }): Promise<boolean> => {
    try {
      await projectsApi.update(project.id, data);
      toast.success("Proyecto actualizado.");
      await reload();
      return true;
    } catch (err: any) {
      toast.error(err.message || "Error al guardar el proyecto.");
      return false;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await projectsApi.delete(id);
      toast.success("Proyecto eliminado.");
      await reload();
    } catch (err: any) {
      toast.error(`No es posible eliminar el proyecto: ${err.message}`);
    }
  };

  return { projects, loading, handleEdit, handleDelete, reload };
}
