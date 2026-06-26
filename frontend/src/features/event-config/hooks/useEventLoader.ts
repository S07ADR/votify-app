import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { eventsApi } from "@/services/api";
import { loadCategoryData, type DbCategory } from "../utils";
import type { UseEventFormState } from "./useEventFormState";

export function useEventLoader(
  isEditMode: boolean,
  eventId: string | undefined,
  formState: UseEventFormState,
) {
  const [isLoading, setIsLoading] = useState(false);
  const snapshotRef = useRef<DbCategory[]>([]);

  const load = async (eid: string) => {
    setIsLoading(true);
    try {
      const eventRes = await eventsApi.getById(eid);
      formState.setName(eventRes.data.name);
      formState.setDescription(eventRes.data.description ?? "");
      formState.setStatus(eventRes.data.status ?? "DRAFT");
      if (eventRes.data.startDate) formState.setStartDate(eventRes.data.startDate.slice(0, 16));
      if (eventRes.data.endDate) formState.setEndDate(eventRes.data.endDate.slice(0, 16));

      const { categoriesApi } = await import("@/services/api");
      const categoriesRes = await categoriesApi.getAll();
      const eventCats = categoriesRes.data.filter((c) => c.eventId === eid);

      const results = await Promise.all(eventCats.map(loadCategoryData));
      snapshotRef.current = results.map((r) => r.dbCat);
      formState.setCategories(results.map((r) => r.formCategory));
    } catch {
      toast.error("No se pudieron cargar los datos del evento.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isEditMode || !eventId) return;
    load(eventId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, eventId]);

  return { isLoading, snapshotRef, reload: load };
}
