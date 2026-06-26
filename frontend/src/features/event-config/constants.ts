import type { NewCriterion } from "./types";

export const DEFAULT_CRITERION: NewCriterion = {
  name: "",
  weight: 10,
  type: "NUMERIC",
  scaleId: "",
};

export const DEFAULT_VOTING_DURATION_DAYS = 7;
