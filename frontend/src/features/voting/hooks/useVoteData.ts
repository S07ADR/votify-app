import { useEffect, useState } from "react";
import { votesApi, projectsApi, categoriesApi, type Project } from "@/services/api";

export interface ProjectVoteCount {
  name: string;
  votes: number;
}

const POLL_INTERVAL_MS = 15_000;

export function useVoteData(categoryId?: string, eventId?: string) {
  const [data, setData] = useState<ProjectVoteCount[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      let projects: Project[];

      if (categoryId) {
        const res = await categoriesApi.getProjects(categoryId);
        projects = res.data;
      } else if (eventId) {
        const catsRes = await categoriesApi.getByEvent(eventId);
        const projectArrays = await Promise.all(
          catsRes.data.map((cat) => categoriesApi.getProjects(cat.id)),
        );
        const projectMap = new Map<string, Project>();
        projectArrays.forEach((res) =>
          res.data.forEach((p) => projectMap.set(p.id, p)),
        );
        projects = Array.from(projectMap.values());
      } else {
        const res = await projectsApi.getAll();
        projects = res.data;
      }

      const votesRes = await votesApi.getAll();

      const counts = projects
        .map((p) => ({
          name: p.title,
          votes: votesRes.data.filter((v) => v.projectId === p.id).length,
        }))
        .sort((a, b) => b.votes - a.votes);

      setData(counts);
    } catch {
      // keep previous data on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, POLL_INTERVAL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId, eventId]);

  return { data, loading };
}
