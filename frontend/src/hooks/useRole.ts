import { useState } from "react";

export type Role =
  | "admin"
  | "publico"
  | "jurado"
  | "supervisor"
  | "competidor"
  | "superuser";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  publico: "Público",
  jurado: "Jurado",
  supervisor: "Supervisor",
  competidor: "Competidor",
  superuser: "Superusuario",
};

export type TabId = "events" | "projects" | "votes" | "supervisor-votes";

export const ROLE_TABS: Record<Role, TabId[]> = {
  admin: ["events"],
  publico: ["votes"],
  jurado: ["votes"],
  supervisor: ["supervisor-votes"],
  competidor: ["projects", "votes"],
  superuser: ["events", "projects", "votes", "supervisor-votes"],
};

export function useRole() {
  const [role, setRoleState] = useState<Role>(() => {
    return (localStorage.getItem("mock_role") as Role) ?? "superuser";
  });

  const setRole = (r: Role) => {
    localStorage.setItem("mock_role", r);
    setRoleState(r);
  };

  return { role, setRole };
}
