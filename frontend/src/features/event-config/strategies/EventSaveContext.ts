import type { UseEventFormState } from "../hooks/useEventFormState";
import type { DbCategory } from "../utils";
import type { IEventSaveStrategy } from "./IEventSaveStrategy";

export class EventSaveContext {
  private strategy!: IEventSaveStrategy;

  constructor(
    readonly formState: UseEventFormState,
    readonly eventId?: string,
    readonly snapshot: DbCategory[] = [],
  ) {}

  setStrategy(strategy: IEventSaveStrategy): void {
    this.strategy = strategy;
  }

  async executeStrategy(): Promise<string> {
    return this.strategy.execute(this);
  }
}
