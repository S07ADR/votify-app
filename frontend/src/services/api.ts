import axios from "axios";
import { API_URL } from "@/config/constants";
import {
  decodeJwtEmail,
  clearAuth,
  isTokenExpired,
} from "@/features/auth/utils";
import { getFriendlyErrorMessage } from "@/lib/errorHandler";

const client = axios.create({ baseURL: API_URL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    if (isTokenExpired(token)) {
      clearAuth();
      window.location.href = "/";
      return Promise.reject(new Error("Session expired"));
    }
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuth();
      window.location.href = "/";
      return Promise.reject(error);
    }
    const friendlyMessage = getFriendlyErrorMessage(error);
    error.message = friendlyMessage;
    return Promise.reject(error);
  },
);

export interface AuthResponse {
  token: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    client.post<AuthResponse>("/api/auth/login", { email, password }),
  register: (name: string, email: string, password: string) =>
    client.post<AuthResponse>("/api/auth/register", { name, email, password }),
  decodeEmail: decodeJwtEmail,
};

export type EventStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "REGISTERING"
  | "MODIFYING"
  | "ACTIVE"
  | "VOTING"
  | "AWARDING"
  | "CLOSED";

export const EVENT_STATUS_ORDER: EventStatus[] = [
  "DRAFT",
  "PUBLISHED",
  "REGISTERING",
  "MODIFYING",
  "ACTIVE",
  "VOTING",
  "AWARDING",
  "CLOSED",
];

export type VotingSessionStatus = "PENDING" | "ACTIVE" | "CLOSED";

export interface Event {
  id: string;
  name: string;
  description: string;
  status: EventStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  type: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  avatarUrl?: string;
}

export interface ProjectPayload {
  title: string;
  description: string;
  type?: string;
  categoryId?: string;
}

export interface Category {
  id: string;
  name: string;
  createdAt: string;
  eventId: string;
}

export interface VotingSession {
  id: string;
  categoryId: string;
  type: string;
  canVoteOwnProject: boolean;
  createdAt: string;
  startTime: string;
  endTime: string;
  allowedVoters: string[];
  votingSessionType?: VotingSessionStatus;
}

export interface Criterion {
  id: string;
  name: string;
  weight: number;
  type: string;
  createdAt: string;
}

export interface Scale {
  id: string;
  description: string;
}

export interface ScaleWithCriteria {
  scale: Scale;
  criteria: Criterion[];
}

export interface CategoryProject {
  id: string;
  projectId: string;
  categoryId: string;
}

export interface RankingEntry {
  projectId: string;
  title: string;
  score: number;
  voteCount: number;
}

export interface VotePayload {
  voterId?: string;
  projectId: string;
  votingSessionId: string;
  comment: string;
  criterionValues: { criterionId: string; numericValue: number }[];
}

export interface CriterionPayload {
  name: string;
  type: string;
  weight: number;
}

export interface ScalePayload {
  description: string;
  criteria: CriterionPayload[];
}

export type VotingType = "SCORE_BASED" | "JURY_BASED" | "SCORE_JURY_BASED";

export interface VotingSessionPayload {
  startTime: string;
  endTime: string;
  scales: ScalePayload[];
  allowedVoters: string[];
  canVoteOwnProject?: boolean;
  votingType?: VotingType;
}

export interface CategoryPayload {
  name: string;
  votingSession?: VotingSessionPayload;
}

export interface EventPayload {
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  categories: CategoryPayload[];
}

export const projectsApi = {
  getAll: () => client.get<Project[]>("/api/projects"),
  getById: (id: string) => client.get<Project>(`/api/projects/${id}`),
  create: (data: ProjectPayload) => client.post<Project>("/api/projects", data),
  update: (id: string, data: Omit<ProjectPayload, "categoryId">) =>
    client.put<Project>(`/api/projects/${id}`, data),
  delete: (id: string) => client.delete<Project>(`/api/projects/${id}`),
  getMembers: (id: string) => client.get<User[]>(`/api/projects/${id}/members`),
  getEligibleMembers: (id: string) =>
    client.get<User[]>(`/api/projects/${id}/eligible-members`),
  addMember: (id: string, userId: string) =>
    client.post(`/api/projects/${id}/members/${userId}`),
  removeMember: (id: string, userId: string) =>
    client.delete(`/api/projects/${id}/members/${userId}`),
};

export const eventsApi = {
  getAll: () => client.get<Event[]>("/api/events"),
  getById: (id: string) => client.get<Event>(`/api/events/${id}`),
  getParticipantCount: (id: string) =>
    client.get<number>(`/api/events/${id}/participants/count`),
  getProjectCount: (id: string) =>
    client.get<number>(`/api/events/${id}/projects/count`),
  create: (data: {
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
  }) => client.post<Event>("/api/events", { status: "DRAFT", ...data }),
  update: (id: string, data: { name: string; description?: string; status?: string; startDate?: string; endDate?: string }) =>
    client.put<Event>(`/api/events/${id}`, data),
  updateStatus: (id: string) =>
    client.patch<Event>(`/api/events/${id}/update`),
  revertStatus: (id: string) =>
    client.patch<Event>(`/api/events/${id}/revert`),
  delete: (id: string) => client.delete(`/api/events/${id}`),
};

export const categoriesApi = {
  getAll: () => client.get<Category[]>("/api/categories"),
  getById: (id: string) => client.get<Category>(`/api/categories/${id}`),
  getByEvent: (eventId: string) =>
    client.get<Category[]>(`/api/events/${eventId}/categories`),
  getProjects: (categoryId: string) =>
    client.get<Project[]>(`/api/categories/${categoryId}/projects`),
  create: (name: string, eventId: string) =>
    client.post<Category>("/api/categories", { name, eventId }),
  delete: (id: string) => client.delete(`/api/categories/${id}`),
};

export const votingSessionsApi = {
  getAll: () => client.get<VotingSession[]>("/api/voting-sessions"),
  getByCategory: (categoryId: string) =>
    client.get<VotingSession[]>(`/api/voting-sessions/category/${categoryId}`),
  create: (data: Partial<VotingSession>) =>
    client.post<VotingSession>("/api/voting-sessions", data),
  update: (id: string, data: Partial<VotingSession>) =>
    client.put<VotingSession>(`/api/voting-sessions/${id}`, data),
  updateStatus: (id: string, status: VotingSessionStatus) =>
    client.patch<VotingSession>(`/api/voting-sessions/${id}/status`, {
      status,
    }),
  delete: (id: string) =>
    client.delete<VotingSession>(`/api/voting-sessions/${id}`),
};

export const scalesApi = {
  create: (data: { votingSessionId: string; description: string }) =>
    client.post<Scale>("/api/scales", data),
  getWithCriteria: (sessionId: string) =>
    client.get<ScaleWithCriteria[]>(
      `/api/scales/voting-session/${sessionId}/with-criteria`,
    ),
  delete: (id: string) => client.delete<Scale>(`/api/scales/${id}`),
};

export const criteriaApi = {
  getAll: () => client.get<Criterion[]>("/api/criteria"),
  getByScale: (scaleId: string) =>
    client.get<Criterion[]>(`/api/criteria/scale/${scaleId}`),
  create: (data: {
    scaleId: string;
    name: string;
    type: string;
    weight: number;
  }) => client.post<Criterion>("/api/criteria", data),
  delete: (id: string) => client.delete<Criterion>(`/api/criteria/${id}`),
};

export const categoryProjectsApi = {
  getAll: () => client.get<CategoryProject[]>("/api/category-projects"),
  getByProject: (projectId: string) =>
    client.get<CategoryProject[]>(
      `/api/category-projects/project/${projectId}`,
    ),
  create: (projectId: string, categoryId: string) =>
    client.post<CategoryProject>("/api/category-projects", {
      projectId,
      categoryId,
    }),
  delete: (id: string) => client.delete(`/api/category-projects/${id}`),
};

export const usersApi = {
  getAll: () => client.get<User[]>("/api/users"),
  getById: (id: string) => client.get<User>(`/api/users/${id}`),
  updateMe: (data: {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => client.patch<User>("/api/users/me", data),
};

export const jurorsApi = {
  getByEvent: (eventId: string) =>
    client.get<User[]>(`/api/users/events/${eventId}/jurors`),
  add: (userId: string, eventId: string) =>
    client.put(`/api/users/${userId}/events/${eventId}/role`, {
      role: "JUROR",
    }),
  remove: (userId: string, eventId: string) =>
    client.delete(`/api/users/events/${eventId}/jurors/${userId}`),
};

export const userEventApi = {
  getMyEvents: () => client.get<Event[]>("/api/users/me/events"),
  getMyRole: (eventId: string) =>
    client.get<string>(`/api/users/me/events/${eventId}/role`),
  setRole: (userId: string, eventId: string, role: string) =>
    client.put(`/api/users/${userId}/events/${eventId}/role`, { role }),
  getMyProjectsForEvent: (eventId: string) =>
    client.get<Project[]>(`/api/users/me/events/${eventId}/projects`),
};

export const rankingsApi = {
  getByCategory: (categoryId: string) =>
    client.get<RankingEntry[]>(`/api/rankings/category/${categoryId}`),
  getGlobal: (eventId: string) =>
    client.get<RankingEntry[]>(
      `/api/rankings/global/${eventId}?eventId=${eventId}`,
    ),
};

export interface AnonymousVote {
  id: string;
  projectId: string;
  votingSessionId: string;
  comment: string;
  createdAt: string;
}

export interface FullVote {
  id: string;
  projectId: string;
  votingSessionId: string;
  comment: string;
  createdAt: string;
  userId?: string;
  userName: string;
  userEmail?: string;
}

export const votesApi = {
  getAll: () => client.get<AnonymousVote[]>("/api/votes/anonymous"),
  getFull: () => client.get<FullVote[]>("/api/votes/full"),
  getFullByEvent: (eventId: string) => client.get<FullVote[]>(`/api/events/${eventId}/votes/full`),
  submit: (payload: VotePayload) => client.post("/api/vote", payload),
  modifyVote: (enable: boolean) =>
    client.post("/api/votes/modify-one-vote-only", { enable }),
};

export interface Material {
  id: string;
  name: string;
  url: string;
  fileType: string;
  size: number;
  uploadedAt: string;
}

export const certificatesApi = {
  download: (projectId: string) =>
    client.get<Blob>(`/api/certificates/projects/${projectId}`, {
      responseType: "blob",
    }),
};

export type NotificationType = "EVENT" | "VOTING" | "PROJECT" | "USER";
export type NotificationSeverity = "INFO" | "SUCCESS" | "WARNING" | "ERROR";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  severity: NotificationSeverity;
  message: string;
  createdAt: string;
}

export const notificationsApi = {
  getMe: () => client.get<Notification[]>("/api/notifications/me"),
};

export const storageApi = {
  uploadProjectMaterial: (projectId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return client.post<string>(
      `/api/storage/upload/project-materials/${projectId}`,
      form,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },
  getProjectMaterials: (projectId: string) =>
    client.get<Material[]>(`/api/storage/project-materials/${projectId}`),
  deleteMaterial: (materialId: string) =>
    client.delete(`/api/storage/project-materials/${materialId}`),
};
