export type Category = { id: string; name: string };
export type Scale = { id: string; description: string };
export type Criterion = {
  id: string;
  name: string;
  weight: number;
  type: string;
};
export type NewCriterion = {
  name: string;
  weight: number;
  type: string;
  scaleId: string;
};
