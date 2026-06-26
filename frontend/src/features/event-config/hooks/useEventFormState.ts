import { useState } from "react";
import { toast } from "sonner";
import { DEFAULT_VOTING_DURATION_DAYS } from "../constants";
import { toLocalISO } from "../utils";
import type {
  EventPayload,
  CategoryPayload,
  CriterionPayload,
  VotingType,
} from "@/services/api";

export type UseEventFormState = ReturnType<typeof useEventFormState>;

export function useEventFormState() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState<CategoryPayload[]>([]);

  // Event date range — defaults: today → today+7
  const todayLocal = () => {
    const d = new Date();
    d.setSeconds(0, 0);
    return toLocalISO(d).slice(0, 16);
  };
  const sevenDaysLater = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setSeconds(0, 0);
    return toLocalISO(d).slice(0, 16);
  };
  const [startDate, setStartDate] = useState(todayLocal);
  const [endDate, setEndDate] = useState(sevenDaysLater);
  const [status, setStatus] = useState("DRAFT");

  const addCategory = (catName: string) => {
    if (!catName.trim() || categories.some((c) => c.name === catName))
      return false;
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + DEFAULT_VOTING_DURATION_DAYS);
    setCategories([
      ...categories,
      {
        name: catName,
        votingSession: {
          startTime: toLocalISO(start),
          endTime: toLocalISO(end),
          scales: [],
          allowedVoters: ["jurado"],
          canVoteOwnProject: false,
          votingType: "SCORE_BASED",
        },
      },
    ]);
    return true;
  };

  const deleteCategory = (catName: string) => {
    setCategories(categories.filter((c) => c.name !== catName));
  };

  const updateCanVoteOwnProject = (catName: string, value: boolean) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        return { ...c, votingSession: { ...c.votingSession, canVoteOwnProject: value } };
      }),
    );
  };

  const updateVotingType = (catName: string, votingType: VotingType) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        const forcedVoters =
          votingType === "JURY_BASED"
            ? ["jurado"]
            : votingType === "SCORE_JURY_BASED"
              ? Array.from(new Set([...( c.votingSession.allowedVoters ?? []), "jurado"]))
              : c.votingSession.allowedVoters ?? [];
        return {
          ...c,
          votingSession: {
            ...c.votingSession,
            votingType,
            allowedVoters: forcedVoters,
            canVoteOwnProject: votingType === "JURY_BASED" ? false : c.votingSession.canVoteOwnProject,
          },
        };
      }),
    );
  };

  const updateAllowedVoters = (catName: string, allowedVoters: string[]) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        return {
          ...c,
          votingSession: { ...c.votingSession, allowedVoters },
        };
      }),
    );
  };

  const updateDates = (catName: string, start: string, end: string) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        return {
          ...c,
          votingSession: {
            ...c.votingSession,
            startTime: start + ":00",
            endTime: end + ":00",
          },
        };
      }),
    );
  };

  const closeVoting = (catName: string) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        return {
          ...c,
          votingSession: {
            ...c.votingSession,
            endTime: toLocalISO(new Date()),
          },
        };
      }),
    );
    toast.success(`Votación de "${catName}" cerrada.`);
  };

  const extend24h = (catName: string) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        const newEnd = new Date(c.votingSession.endTime);
        newEnd.setHours(newEnd.getHours() + 24);
        return {
          ...c,
          votingSession: {
            ...c.votingSession,
            endTime: toLocalISO(newEnd),
          },
        };
      }),
    );
    toast.info(`Plazo extendido 24h para "${catName}".`);
  };

  const renameScale = (catName: string, scaleIndex: number, newDescription: string) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        const newScales = c.votingSession.scales.map((s, i) =>
          i === scaleIndex ? { ...s, description: newDescription } : s,
        );
        return { ...c, votingSession: { ...c.votingSession, scales: newScales } };
      }),
    );
  };

  const addScale = (catName: string, scaleDesc: string) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        return {
          ...c,
          votingSession: {
            ...c.votingSession,
            scales: [
              ...c.votingSession.scales,
              { description: scaleDesc, criteria: [] },
            ],
          },
        };
      }),
    );
  };

  const addCriterion = (
    catName: string,
    scaleIndex: number,
    criterion: CriterionPayload,
  ) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        const newScales = [...c.votingSession.scales];
        if (newScales[scaleIndex]) {
          newScales[scaleIndex] = {
            ...newScales[scaleIndex],
            criteria: [...newScales[scaleIndex].criteria, criterion],
          };
        }
        return {
          ...c,
          votingSession: { ...c.votingSession, scales: newScales },
        };
      }),
    );
  };

  const deleteScale = (catName: string, scaleIndex: number) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        return {
          ...c,
          votingSession: {
            ...c.votingSession,
            scales: c.votingSession.scales.filter((_, i) => i !== scaleIndex),
          },
        };
      }),
    );
  };

  const deleteCriterion = (
    catName: string,
    scaleIndex: number,
    criterionIndex: number,
  ) => {
    setCategories(
      categories.map((c) => {
        if (c.name !== catName || !c.votingSession) return c;
        const newScales = [...c.votingSession.scales];
        if (newScales[scaleIndex]) {
          newScales[scaleIndex] = {
            ...newScales[scaleIndex],
            criteria: newScales[scaleIndex].criteria.filter(
              (_, i) => i !== criterionIndex,
            ),
          };
        }
        return {
          ...c,
          votingSession: { ...c.votingSession, scales: newScales },
        };
      }),
    );
  };

  const getPayload = (): EventPayload => ({
    name,
    description,
    startDate,
    endDate,
    categories,
  });

  return {
    name,
    setName,
    description,
    setDescription,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    status,
    setStatus,
    categories,
    setCategories,
    addCategory,
    deleteCategory,
    updateDates,
    closeVoting,
    extend24h,
    addScale,
    deleteScale,
    renameScale,
    addCriterion,
    deleteCriterion,
    updateAllowedVoters,
    updateCanVoteOwnProject,
    updateVotingType,
    getPayload,
  };
}
