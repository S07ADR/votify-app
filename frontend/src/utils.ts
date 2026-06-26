export const formatDate = (isoString: string) =>
  new Date(isoString).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatDateLong = (isoString: string) =>
  new Date(isoString).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const scoreColor = (score: number) => {
  if (score >= 9) return "text-emerald-400";
  if (score >= 8) return "text-primary";
  return "text-muted-foreground";
};

import type { VotingSession } from "@/services/api";

const SESSION_PENDING = {
  text: "EN PREPARACIÓN",
  color: "text-amber-600 border-amber-600/40 bg-amber-600/8 dark:text-amber-500 dark:border-amber-500/40 dark:bg-amber-500/10",
} as const;
const SESSION_ACTIVE = {
  text: "ACTIVA",
  color: "text-emerald-600 border-emerald-600/40 bg-emerald-600/8 dark:text-emerald-500 dark:border-emerald-500/40 dark:bg-emerald-500/10",
} as const;
const SESSION_CLOSED = {
  text: "FINALIZADA",
  color: "text-red-600 border-red-600/40 bg-red-600/8 dark:text-red-500 dark:border-red-500/40 dark:bg-red-500/10",
} as const;

export const getSessionStatusBadge = (session?: VotingSession): { text: string; color: string } => {
  if (!session) return SESSION_PENDING;

  if (session.votingSessionType === "ACTIVE") return SESSION_ACTIVE;
  if (session.votingSessionType === "CLOSED") return SESSION_CLOSED;
  if (session.votingSessionType === "PENDING") return SESSION_PENDING;

  // Fallback: derive from timestamps when backend status field is not yet present
  const now = new Date();
  const start = new Date(session.startTime);
  const end = new Date(session.endTime);
  if (now >= start && now <= end) return SESSION_ACTIVE;
  if (now > end) return SESSION_CLOSED;
  return SESSION_PENDING;
};

export const getCategoryStatus = (categoryId: string, sessions: VotingSession[]) => {
  const session = sessions.find((s) => s.categoryId === categoryId);
  if (!session)
    return {
      text: "En Preparación",
      color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-500 border-amber-200 dark:border-amber-800",
    };

  if (session.votingSessionType === "ACTIVE")
    return {
      text: "Activo",
      color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-500 border-emerald-200 dark:border-emerald-800",
    };
  if (session.votingSessionType === "CLOSED")
    return {
      text: "Finalizado",
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500 border-red-200 dark:border-red-800",
    };
  if (session.votingSessionType === "PENDING")
    return {
      text: "En espera",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500 border-blue-200 dark:border-blue-800",
    };

  // Fallback: derive from timestamps when backend status field is not yet present
  const now = new Date();
  const start = new Date(session.startTime);
  const end = new Date(session.endTime);
  if (now < start)
    return {
      text: "En espera",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500 border-blue-200 dark:border-blue-800",
    };
  if (now >= start && now <= end)
    return {
      text: "Activo",
      color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-500 border-emerald-200 dark:border-emerald-800",
    };
  return {
    text: "Finalizado",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500 border-red-200 dark:border-red-800",
  };
};
