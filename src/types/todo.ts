export type Priority = "high" | "medium" | "low";

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  pending?: boolean;
  category?: string;
  priority?: Priority;
  due?: string;
}

export type OptimisticAction =
  | { type: "add"; todo: Todo }
  | { type: "toggle"; id: number }
  | { type: "delete"; id: number };
