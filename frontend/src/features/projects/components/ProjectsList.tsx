import { useState, useEffect } from "react";
import { projectsApi, categoriesApi, type Project } from "@/services/api";
import { Button } from "@/components/ui/button";
import { FileX2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import ProjectListItem from "./ProjectListItem";
import ProjectDrawer from "./ProjectDrawer";
import VotingDialog from "@/features/voting/components/VotingDialog";

export type { Project };

export default function ProjectsList({ categoryId, isActive = false }: { categoryId?: string; isActive?: boolean }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [votingProject, setVotingProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (categoryId ? categoriesApi.getProjects(categoryId) : projectsApi.getAll())
      .then((res) => { setProjects(res.data); setError(null); })
      .catch(() => setError("Ha ocurrido un error al cargar los proyectos."))
      .finally(() => setLoading(false));
  }, [categoryId]);

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col min-h-full">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border/50 overflow-hidden bg-card">
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-full mt-3" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-4/6" />
              </div>
              <div className="flex justify-end px-4 pb-4">
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
          <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-xl p-6 max-w-md mx-auto">
            <h3 className="text-lg font-bold mb-2">¡Oops! Algo ha ido mal</h3>
            <p className="text-sm">{error}</p>
            <Button variant="outline" className="mt-4 border-destructive/30 hover:bg-destructive/10" onClick={() => window.location.reload()}>
              Reintentar
            </Button>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in bg-card border-2 border-dashed border-border/80 rounded-2xl mx-auto w-full px-6 shadow-sm">
          <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mb-4 text-muted-foreground/60">
            <FileX2 className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-2 text-foreground">No hay proyectos actualmente</h3>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            Aún no hay ningún proyecto disponible en esta categoría. Vuelve a revisar más adelante.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((project, index) => (
            <ProjectListItem
              key={project.id}
              project={project}
              index={index}
              isActive={isActive}
              onSelect={() => setSelectedProject(project)}
              onVote={() => setVotingProject(project)}
            />
          ))}
        </div>
      )}

      <ProjectDrawer
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        project={selectedProject}
        onVoteClick={() => setVotingProject(selectedProject)}
        isActive={isActive}
      />
      <VotingDialog
        isOpen={!!votingProject}
        onClose={() => setVotingProject(null)}
        project={votingProject}
      />
    </div>
  );
}
