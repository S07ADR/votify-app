import {
  categoriesApi,
  votingSessionsApi,
  scalesApi,
  criteriaApi,
  type CategoryPayload,
  type VotingType,
} from "@/services/api";

export const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

// Converts a Date to a local datetime string ("YYYY-MM-DDTHH:mm:ss") without UTC offset,
// so the backend (Java LocalDateTime) stores the time the user actually sees.
export const toLocalISO = (d: Date): string => {
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 19);
};

export interface DbScale {
  id: string;
  description: string;
  criteria: { id: string; name: string }[];
}

export interface DbCategory {
  id: string;
  name: string;
  sessionId?: string;
  scales: DbScale[];
}

const ROLE_TO_BACKEND: Record<string, string> = {
  jurado: "JUROR",
  publico: "PUBLIC",
  supervisor: "SUPERVISOR",
  competidor: "COMPETITOR",
};

const ROLE_TO_FRONTEND: Record<string, string> = {
  JUROR: "jurado",
  PUBLIC: "publico",
  SUPERVISOR: "supervisor",
  COMPETITOR: "competidor",
};

export const loadCategoryData = async (
  cat: { id: string; name: string },
): Promise<{ dbCat: DbCategory; formCategory: CategoryPayload }> => {
  const sessionsRes = await votingSessionsApi.getByCategory(cat.id);
  const session = sessionsRes.data[0];
  const dbCat: DbCategory = { id: cat.id, name: cat.name, sessionId: session?.id, scales: [] };
  let votingSession: CategoryPayload["votingSession"] = undefined;

  if (session) {
    const scalesRes = await scalesApi.getWithCriteria(session.id);
    dbCat.scales = scalesRes.data.map((s) => ({
      id: s.scale.id,
      description: s.scale.description,
      criteria: s.criteria.map((c) => ({ id: c.id, name: c.name })),
    }));
    votingSession = {
      startTime: session.startTime,
      endTime: session.endTime,
      votingType: (session.type as VotingType) ?? "SCORE_BASED",
      scales: scalesRes.data.map((s) => ({
        description: s.scale.description,
        criteria: s.criteria.map((c) => ({ name: c.name, type: c.type, weight: c.weight * 100 })),
      })),
      allowedVoters: (session.allowedVoters ?? []).map((r) => ROLE_TO_FRONTEND[r]).filter(Boolean),
      canVoteOwnProject: session.canVoteOwnProject ?? false,
    };
  }

  return { dbCat, formCategory: { name: cat.name, votingSession } };
};

export const deleteDbCategory = async (dbCat: DbCategory) => {
  for (const dbScale of dbCat.scales) {
    for (const dbCrit of dbScale.criteria) {
      await criteriaApi.delete(dbCrit.id);
    }
    await scalesApi.delete(dbScale.id);
  }
  if (dbCat.sessionId) {
    await votingSessionsApi.delete(dbCat.sessionId);
  }
  await categoriesApi.delete(dbCat.id);
};

const toLocalDateTime = (iso: string) => iso.split(".")[0];

const toBackendVoters = (allowedVoters: string[]) =>
  allowedVoters.map((r) => ROLE_TO_BACKEND[r]).filter(Boolean);

/** Creates a category and all its nested entities from scratch — no diffing. */
export const createCategoryFull = async (
  cat: CategoryPayload,
  eventId: string,
) => {
  const catRes = await categoriesApi.create(cat.name, eventId);
  const categoryId = catRes.data.id;

  if (!cat.votingSession) return;

  const sessionRes = await votingSessionsApi.create({
    categoryId,
    eventId,
    type: cat.votingSession.votingType ?? "SCORE_BASED",
    canVoteOwnProject: cat.votingSession.canVoteOwnProject ?? false,
    startTime: toLocalDateTime(cat.votingSession.startTime),
    endTime: toLocalDateTime(cat.votingSession.endTime),
    allowedVoters: toBackendVoters(cat.votingSession.allowedVoters ?? []),
  } as any);
  const sessionId = sessionRes.data.id;

  for (const scale of cat.votingSession.scales) {
    const scaleRes = await scalesApi.create({
      votingSessionId: sessionId,
      description: scale.description,
    });
    for (const criterion of scale.criteria) {
      await criteriaApi.create({
        scaleId: scaleRes.data.id,
        name: criterion.name,
        type: criterion.type.toUpperCase(),
        weight: criterion.weight / 100,
      });
    }
  }
};

/** Syncs a category that already exists in the DB — diffs scales and criteria against the snapshot. */
export const syncCategoryWithDiff = async (
  cat: CategoryPayload,
  eventId: string,
  dbCat: DbCategory,
) => {
  const categoryId = dbCat.id;
  let sessionId: string | undefined = dbCat.sessionId;
  const dbScales = dbCat.scales;

  if (!cat.votingSession) return;

  const sessionPayload = {
    categoryId,
    eventId,
    type: cat.votingSession.votingType ?? "SCORE_BASED",
    canVoteOwnProject: cat.votingSession.canVoteOwnProject ?? false,
    startTime: toLocalDateTime(cat.votingSession.startTime),
    endTime: toLocalDateTime(cat.votingSession.endTime),
    allowedVoters: toBackendVoters(cat.votingSession.allowedVoters ?? []),
  } as any;

  if (!sessionId) {
    const sessionRes = await votingSessionsApi.create(sessionPayload);
    sessionId = sessionRes.data.id;
  } else {
    await votingSessionsApi.update(sessionId, sessionPayload);
  }

  const formScaleDescs = new Set(cat.votingSession.scales.map((s) => s.description));
  for (const dbScale of dbScales) {
    if (!formScaleDescs.has(dbScale.description)) {
      for (const dbCrit of dbScale.criteria) await criteriaApi.delete(dbCrit.id);
      await scalesApi.delete(dbScale.id);
    }
  }

  for (const formScale of cat.votingSession.scales) {
    const existingDbScale = dbScales.find((s) => s.description === formScale.description);
    let scaleId: string;
    let dbCriteria: { id: string; name: string }[];

    if (existingDbScale) {
      scaleId = existingDbScale.id;
      dbCriteria = existingDbScale.criteria;
    } else {
      const scaleRes = await scalesApi.create({
        votingSessionId: sessionId,
        description: formScale.description,
      });
      scaleId = scaleRes.data.id;
      dbCriteria = [];
    }

    const formCritNames = new Set(formScale.criteria.map((c) => c.name));
    const dbCritNames = new Set(dbCriteria.map((c) => c.name));

    for (const dbCrit of dbCriteria) {
      if (!formCritNames.has(dbCrit.name)) await criteriaApi.delete(dbCrit.id);
    }
    for (const formCrit of formScale.criteria) {
      if (!dbCritNames.has(formCrit.name)) {
        await criteriaApi.create({
          scaleId,
          name: formCrit.name,
          type: formCrit.type.toUpperCase(),
          weight: formCrit.weight / 100,
        });
      }
    }
  }
};
