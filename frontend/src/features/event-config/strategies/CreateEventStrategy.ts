import { eventsApi } from "@/services/api";
import { createCategoryFull } from "../utils";
import type { IEventSaveStrategy } from "./IEventSaveStrategy";
import type { EventSaveContext } from "./EventSaveContext";
import { toISO } from "./strategiesUtils";

export class CreateEventStrategy implements IEventSaveStrategy {
  async execute(context: EventSaveContext): Promise<string> {
    const { formState } = context;

    const eventRes = await eventsApi.create({
      name: formState.name,
      description: formState.description,
      startDate: toISO(formState.startDate),
      endDate: toISO(formState.endDate),
    });

    const eventId = eventRes.data.id;
    for (const cat of formState.categories) {
      await createCategoryFull(cat, eventId);
    }

    return eventId;
  }
}
