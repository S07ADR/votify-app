import { eventsApi } from "@/services/api";
import { createCategoryFull, syncCategoryWithDiff, deleteDbCategory } from "../utils";
import { toISO } from "./strategiesUtils";
import type { IEventSaveStrategy } from "./IEventSaveStrategy";
import type { EventSaveContext } from "./EventSaveContext";

export class EditEventStrategy implements IEventSaveStrategy {
  async execute(context: EventSaveContext): Promise<string> {
    const { formState, snapshot, eventId } = context;

    if (!eventId) throw new Error("EditEventStrategy requires an eventId in context");

    await eventsApi.update(eventId, {
      name: formState.name,
      description: formState.description,
      status: formState.status,
      startDate: toISO(formState.startDate),
      endDate: toISO(formState.endDate),
    });

    const formCatNames = new Set(formState.categories.map((c) => c.name));

    for (const dbCat of snapshot) {
      if (!formCatNames.has(dbCat.name)) await deleteDbCategory(dbCat);
    }

    for (const cat of formState.categories) {
      const dbCat = snapshot.find((d) => d.name === cat.name);
      if (dbCat) {
        await syncCategoryWithDiff(cat, eventId, dbCat);
      } else {
        await createCategoryFull(cat, eventId);
      }
    }

    return eventId;
  }
}
