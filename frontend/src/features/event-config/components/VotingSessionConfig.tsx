import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Clock } from "lucide-react";
import ScaleCard from "./ScaleCard";
import HelpTooltip from "./HelpTooltip";
import type { CategoryPayload, CriterionPayload, VotingType } from "@/services/api";

const VOTER_ROLES = [
  { id: "jurado", label: "Jurado" },
  { id: "publico", label: "Público" },
  { id: "competidor", label: "Competidor" },
];

const VOTING_TYPES: { id: VotingType; label: string; description: string }[] = [
  { id: "SCORE_BASED", label: "Por Puntuación", description: "Cualquier votante permitido puntúa directamente." },
  { id: "JURY_BASED", label: "Por Jurado", description: "Solo el jurado oficial emite votos." },
  { id: "SCORE_JURY_BASED", label: "Puntuación + Jurado", description: "Combina votos del jurado y del público." },
];

type Session = NonNullable<CategoryPayload["votingSession"]>;

interface Props {
  session: Session;
  onUpdateDates: (start: string, end: string) => void;
  onUpdateAllowedVoters: (voters: string[]) => void;
  onUpdateCanVoteOwnProject: (value: boolean) => void;
  onUpdateVotingType: (type: VotingType) => void;
  onCloseVoting: () => void;
  onExtend24h: () => void;
  onAddScale: (desc: string) => void;
  onDeleteScale: (scaleIndex: number) => void;
  onRenameScale: (scaleIndex: number, newDescription: string) => void;
  onAddCriterion: (scaleIndex: number, criterion: CriterionPayload) => void;
  onDeleteCriterion: (scaleIndex: number, criterionIndex: number) => void;
  eventEndDate: string;
}

export default function VotingSessionConfig({
  session,
  onUpdateDates,
  onUpdateAllowedVoters,
  onUpdateCanVoteOwnProject,
  onUpdateVotingType,
  onCloseVoting,
  onExtend24h,
  onAddScale,
  onDeleteScale,
  onRenameScale,
  onAddCriterion,
  onDeleteCriterion,
  eventEndDate,
}: Props) {
  const [editStart, setEditStart] = useState(session.startTime.slice(0, 16));
  const [editEnd, setEditEnd] = useState(session.endTime.slice(0, 16));
  const [newScaleDesc, setNewScaleDesc] = useState("");

  useEffect(() => {
    setEditStart(session.startTime.slice(0, 16));
  }, [session.startTime]);

  useEffect(() => {
    setEditEnd(session.endTime.slice(0, 16));
  }, [session.endTime]);

  const handleAddScale = () => {
    if (!newScaleDesc.trim()) return;
    onAddScale(newScaleDesc);
    setNewScaleDesc("");
  };

  const votingType = session.votingType ?? "SCORE_BASED";
  const isJuryOnly = votingType === "JURY_BASED";
  const juradoLocked = votingType === "JURY_BASED" || votingType === "SCORE_JURY_BASED";

  return (
    <div className="space-y-6">
      {/* Voting type selector */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground flex items-center gap-1">
          Tipo de votación
          <HelpTooltip
            text="Define cómo se agregan los votos. Por Puntuación: cualquier rol permitido puntúa. Por Jurado: solo evaluadores oficiales. Puntuación + Jurado: ambos sistemas combinados."
            side="right"
          />
        </Label>
        <div className="flex flex-wrap gap-2">
          {VOTING_TYPES.map((vt) => (
            <label
              key={vt.id}
              title={vt.description}
              className={`flex items-center gap-2 cursor-pointer select-none rounded-md border px-3 py-1.5 text-sm transition-colors ${
                votingType === vt.id
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <input
                type="radio"
                name="votingType"
                value={vt.id}
                checked={votingType === vt.id}
                onChange={() => onUpdateVotingType(vt.id)}
                className="sr-only"
              />
              {vt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Date range */}
      <div className="flex flex-wrap gap-4 items-end">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">
            Inicio de Votación
          </Label>
          <Input
            type="datetime-local"
            value={editStart}
            max={eventEndDate}
            onChange={(e) => {
              setEditStart(e.target.value);
              onUpdateDates(e.target.value, editEnd);
            }}
            className="h-9 w-[13.5rem] text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">
            Fin de Votación
          </Label>
          <Input
            type="datetime-local"
            value={editEnd}
            max={eventEndDate}
            onChange={(e) => {
              setEditEnd(e.target.value);
              onUpdateDates(editStart, e.target.value);
            }}
            className="h-9 w-[13.5rem] text-sm"
          />
        </div>
        <div className="flex gap-2 ml-auto">
          <Button
            size="sm"
            variant="destructive"
            className="gap-1.5"
            onClick={onCloseVoting}
          >
            <Lock className="h-3.5 w-3.5" /> Cerrar
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={onExtend24h}
          >
            <Clock className="h-3.5 w-3.5" /> +24h
          </Button>
        </div>
      </div>

      {/* Voter roles */}
      <div className="space-y-2 pt-4 border-t">
        <Label className="text-xs text-muted-foreground flex items-center gap-1">
          ¿Quién puede votar?
          <HelpTooltip
            text="Selecciona los roles que pueden emitir votos en esta categoría. Jurado: evaluadores oficiales. Público: espectadores registrados. Competidor: los propios participantes."
            side="right"
          />
        </Label>
        <div className="flex flex-wrap gap-4 pt-1">
          {VOTER_ROLES.map((role) => {
            const checked = (session.allowedVoters ?? []).includes(role.id);
            const locked = role.id === "jurado" ? juradoLocked : isJuryOnly;
            return (
              <label
                key={role.id}
                className={`flex items-center gap-2 select-none ${locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={locked}
                  onChange={() => {
                    if (locked) return;
                    const current = session.allowedVoters ?? [];
                    onUpdateAllowedVoters(
                      checked
                        ? current.filter((v) => v !== role.id)
                        : [...current, role.id],
                    );
                  }}
                  className="h-4 w-4 accent-primary"
                />
                <span className="text-sm">{role.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Self-vote toggle */}
      <div className="pt-4 border-t">
        <label className={`flex items-center gap-3 select-none ${isJuryOnly ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
          <input
            type="checkbox"
            checked={isJuryOnly ? false : (session.canVoteOwnProject ?? false)}
            disabled={isJuryOnly}
            onChange={(e) => { if (!isJuryOnly) onUpdateCanVoteOwnProject(e.target.checked); }}
            className="h-4 w-4 accent-primary"
          />
          <div className="flex-1">
            <span className="text-sm font-medium flex items-center gap-1">
              Permitir autovoto
              <HelpTooltip
                text="Cuando está activo, los participantes pueden votar por su propio proyecto en esta categoría. No aplica en modo Por Jurado."
                side="right"
              />
            </span>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isJuryOnly
                ? "No aplica en modo Por Jurado."
                : "Los participantes podrán votar por su propio proyecto."}
            </p>
          </div>
        </label>
      </div>

      {/* Scale adder */}
      {session.scales.length === 0 ? (
        <div className="flex gap-3 items-end">
          <div className="flex-1 space-y-1">
            <Label className="text-xs text-muted-foreground flex items-center gap-1">
              Añadir Barémo
              <HelpTooltip
                text="Un barémo es la escala de evaluación de esta categoría. Define los criterios con sus pesos (%) para que los votantes puntúen cada proyecto. Solo se permite un barémo por categoría."
                side="right"
              />
            </Label>
            <Input
              placeholder="Ej: Evaluación Técnica Final"
              value={newScaleDesc}
              onChange={(e) => setNewScaleDesc(e.target.value)}
              className="h-9"
            />
          </div>
          <Button size="sm" onClick={handleAddScale}>
            Añadir Barémo
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Solo se permite un barémo por categoría.
        </p>
      )}

      {/* Scale cards */}
      <div className="space-y-4">
        {session.scales.map((scale, i) => (
          <ScaleCard
            key={i}
            scale={scale}
            index={i}
            onDelete={() => onDeleteScale(i)}
            onRenameScale={(desc) => onRenameScale(i, desc)}
            onAddCriterion={onAddCriterion}
            onDeleteCriterion={(critIndex) => onDeleteCriterion(i, critIndex)}
          />
        ))}
      </div>
    </div>
  );
}
