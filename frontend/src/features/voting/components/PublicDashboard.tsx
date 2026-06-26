import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

import { votesApi, projectsApi, categoriesApi, type Project, type AnonymousVote } from "@/services/api";
import VoteCountList from "./VoteCountList";

export default function PublicDashboard({ eventId }: { eventId?: string }) {
  const [votes, setVotes] = useState<AnonymousVote[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        let currentProjects: Project[];

        if (eventId) {
          const catsRes = await categoriesApi.getByEvent(eventId);
          const projectArrays = await Promise.all(
            catsRes.data.map((cat) => categoriesApi.getProjects(cat.id)),
          );
          const projectMap = new Map<string, Project>();
          projectArrays.forEach((res) =>
            res.data.forEach((p) => projectMap.set(p.id, p)),
          );
          currentProjects = Array.from(projectMap.values());
        } else {
          const res = await projectsApi.getAll();
          currentProjects = res.data;
        }

        const votesRes = await votesApi.getAll();
        
        // Filter votes to only include those for the current projects
        const projectIds = new Set(currentProjects.map(p => p.id));
        const filteredVotes = votesRes.data.filter(v => projectIds.has(v.projectId));

        if (isMounted) {
          setProjects(currentProjects);
          setVotes(filteredVotes);
        }
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, [eventId]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-8 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Cargando datos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <VoteCountList votes={votes} projects={projects} />
    </div>
  );
}
