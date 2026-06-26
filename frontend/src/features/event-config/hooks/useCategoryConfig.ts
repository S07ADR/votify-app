import { useState, useTransition } from "react";
import {
  votingSessionsApi,
  scalesApi,
  criteriaApi,
  type VotingSession,
} from "@/services/api";
import { toast } from "sonner";
import type { Scale, Criterion } from "../types";
import { toLocalInput, toLocalISO } from "../utils";
import { DEFAULT_CRITERION, DEFAULT_VOTING_DURATION_DAYS } from "../constants";

export function useCategoryConfig(categoryId: string) {
  const [loading, startLoadTransition] = useTransition();
  const [isClosing, startCloseTransition] = useTransition();
  const [isExtending, startExtendTransition] = useTransition();

  const [votingSession, setVotingSession] = useState<VotingSession | null>(
    null,
  );
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [scales, setScales] = useState<Scale[]>([]);
  const [newScaleDesc, setNewScaleDesc] = useState("");
  const [criteriaByScale, setCriteriaByScale] = useState<
    Record<string, Criterion[]>
  >({});
  const [newCriterion, setNewCriterion] = useState(DEFAULT_CRITERION);

  const loadScalesWithCriteria = async (sessionId: string) => {
    try {
      const res = await scalesApi.getWithCriteria(sessionId);
      const mappedScales: Scale[] = [];
      const mappedCriteria: Record<string, Criterion[]> = {};
      res.data.forEach((swc: any) => {
        mappedScales.push(swc.scale);
        mappedCriteria[swc.scale.id] = swc.criteria;
      });
      setScales(mappedScales);
      setCriteriaByScale(mappedCriteria);
    } catch (err) {
      console.error(err);
    }
  };

  const load = () => {
    setVotingSession(null);
    setScales([]);
    startLoadTransition(async () => {
      try {
        const res = await votingSessionsApi.getByCategory(categoryId);
        const session = res.data[0];
        if (session) {
          setVotingSession(session);
          setEditStart(toLocalInput(session.startTime));
          setEditEnd(toLocalInput(session.endTime));
          loadScalesWithCriteria(session.id);
        }
      } catch (err) {
        console.error(err);
      }
    });
  };

  const enableVoting = async () => {
    try {
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + DEFAULT_VOTING_DURATION_DAYS);
      const res = await votingSessionsApi.create({
        categoryId,
        votingType: "SCORE_BASED",
        canVoteOwnProject: false,
        startTime: toLocalISO(start),
        endTime: toLocalISO(end),
      } as unknown as VotingSession);
      const session = res.data;
      setVotingSession(session);
      setEditStart(toLocalInput(session.startTime));
      setEditEnd(toLocalInput(session.endTime));
      toast.success("Votación habilitada");
    } catch (err: any) {
      toast.error(`No es posible habilitar la votación: ${err.message}`);
    }
  };

  const updateDates = async () => {
    if (!votingSession) return;
    try {
      await votingSessionsApi.update(votingSession.id, {
        ...votingSession,
        startTime: editStart + ":00",
        endTime: editEnd + ":00",
      });
      toast.success("Fechas actualizadas");
    } catch (err: any) {
      toast.error(`No es posible actualizar las fechas: ${err.message}`);
    }
  };

  const closeVoting = () => {
    if (!votingSession) return;
    startCloseTransition(async () => {
      try {
        const updated = await votingSessionsApi.update(votingSession.id, {
          ...votingSession,
          endTime: toLocalISO(new Date()),
        });
        setVotingSession(updated.data);
        setEditEnd(toLocalInput(updated.data.endTime));
        toast.success("Votación cerrada.");
      } catch (err: any) {
        toast.error(`No es posible cerrar la votación: ${err.message}`);
      }
    });
  };

  const extend24h = () => {
    if (!votingSession) return;
    startExtendTransition(async () => {
      try {
        const newEnd = new Date(votingSession.endTime);
        newEnd.setHours(newEnd.getHours() + 24);
        const updated = await votingSessionsApi.update(votingSession.id, {
          ...votingSession,
          endTime: toLocalISO(newEnd),
        });
        setVotingSession(updated.data);
        setEditEnd(toLocalInput(updated.data.endTime));
        toast.success("Votación extendida 24h.");
      } catch (err: any) {
        toast.error(`No es posible extender la votación: ${err.message}`);
      }
    });
  };

  const addScale = async () => {
    if (!newScaleDesc.trim() || !votingSession) return;
    try {
      const res = await scalesApi.create({
        votingSessionId: votingSession.id,
        description: newScaleDesc,
      });
      setNewScaleDesc("");
      setScales([...scales, res.data]);
      toast.success("Barémo añadido");
    } catch (err: any) {
      toast.error(`No es posible añadir el barémo: ${err.message}`);
    }
  };

  const addCriterion = async (scaleId: string) => {
    if (!newCriterion.name.trim() || newCriterion.scaleId !== scaleId) return;
    const currentCriteria = criteriaByScale[scaleId] || [];
    const currentSum = currentCriteria.reduce((sum, c) => sum + c.weight, 0);
    const newWeightDecimal = newCriterion.weight / 100;
    if (currentSum + newWeightDecimal > 1.001) {
      const available = Math.round((1 - currentSum) * 100);
      toast.error(
        `El peso total no puede sobrepasar el 100%. Queda un máximo de ${Math.max(0, available)}% disponible.`,
      );
      return;
    }
    try {
      const res = await criteriaApi.create({
        scaleId,
        name: newCriterion.name,
        type: newCriterion.type.toUpperCase(),
        weight: newWeightDecimal,
      });
      setCriteriaByScale((prev) => ({
        ...prev,
        [scaleId]: [...(prev[scaleId] || []), res.data],
      }));
      setNewCriterion(DEFAULT_CRITERION);
      toast.success("Criterio añadido");
    } catch (err: any) {
      toast.error(`No es posible añadir el criterio: ${err.message}`);
    }
  };

  return {
    loading,
    isClosing,
    isExtending,
    votingSession,
    editStart,
    setEditStart,
    editEnd,
    setEditEnd,
    scales,
    newScaleDesc,
    setNewScaleDesc,
    criteriaByScale,
    newCriterion,
    setCriterionField: (updates: Partial<typeof newCriterion>) =>
      setNewCriterion((prev) => ({ ...prev, ...updates })),
    load,
    enableVoting,
    updateDates,
    closeVoting,
    extend24h,
    addScale,
    addCriterion,
  };
}
