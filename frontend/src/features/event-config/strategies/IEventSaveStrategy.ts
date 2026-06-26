import type { EventSaveContext } from "./EventSaveContext";

export interface IEventSaveStrategy {
  execute(context: EventSaveContext): Promise<string>;
}
