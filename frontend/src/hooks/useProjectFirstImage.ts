import { useEffect, useState } from "react";
import { storageApi } from "@/services/api";

export function useProjectFirstImage(projectId: string): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    storageApi.getProjectMaterials(projectId).then(({ data }) => {
      const first = data.find((m) => m.fileType === "IMAGE");
      setUrl(first?.url ?? null);
    });
  }, [projectId]);

  return url;
}
