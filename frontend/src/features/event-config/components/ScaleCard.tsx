import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import HelpTooltip from "./HelpTooltip";
import type { ScalePayload, CriterionPayload } from "@/services/api";

type Props = {
  scale: ScalePayload;
  index: number;
  onDelete: () => void;
  onRenameScale: (newDescription: string) => void;
  onAddCriterion: (scaleIndex: number, criterion: CriterionPayload) => void;
  onDeleteCriterion: (criterionIndex: number) => void;
};

export default function ScaleCard({
  scale,
  index,
  onDelete,
  onRenameScale,
  onAddCriterion,
  onDeleteCriterion,
}: Props) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(scale.description);
  const [newCriterion, setNewCriterion] = useState<CriterionPayload>({
    name: "",
    type: "NUMERIC",
    weight: 10,
  });

  const commitRename = () => {
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== scale.description) onRenameScale(trimmed);
    else setDraftName(scale.description);
    setEditingName(false);
  };

  const currentTotalWeight = scale.criteria.reduce(
    (sum, crit) => sum + (crit.weight || 0),
    0,
  );
  const remainingWeight = Math.max(0, 100 - currentTotalWeight);

  const handleAdd = () => {
    if (!newCriterion.name.trim()) return;
    if (currentTotalWeight + newCriterion.weight > 100) {
      toast.error(
        `La suma de pesos no puede superar el 100%. Queda ${remainingWeight}% disponible.`,
      );
      return;
    }
    onAddCriterion(index, newCriterion);
    const nextRemaining = remainingWeight - newCriterion.weight;
    setNewCriterion({
      name: "",
      type: "NUMERIC",
      weight: Math.min(10, Math.max(1, nextRemaining)),
    });
  };

  return (
    <div className="pl-4 border-l-2 border-primary/30 pt-1">
      {/* Header */}
      <div className="flex justify-between items-center mb-3 gap-2">
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-sm font-medium text-muted-foreground">
            Barémo {index + 1}:
          </span>
          <HelpTooltip
            text="El barémo define la escala de evaluación de esta categoría. Ponle un nombre descriptivo y añade los criterios con sus pesos."
            side="right"
          />
        </div>
        {editingName ? (
          <Input
            autoFocus
            className="h-7 text-sm font-semibold text-primary flex-1"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setDraftName(scale.description);
                setEditingName(false);
              }
            }}
          />
        ) : (
          <h4
            className="font-semibold text-primary flex-1 cursor-pointer hover:underline decoration-dotted"
            title="Haz clic para renombrar"
            onClick={() => {
              setDraftName(scale.description);
              setEditingName(true);
            }}
          >
            {scale.description}
          </h4>
        )}
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-destructive hover:bg-destructive/10 shrink-0"
          onClick={onDelete}
          title="Eliminar Barémo"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Criteria list */}
      <div className="space-y-2 mb-4 pl-4 border-l-2 border-primary/20">
        <div className="flex items-center gap-1 mb-1">
          <span className="text-xs font-medium text-muted-foreground">
            Criterios
          </span>
          <HelpTooltip
            text="Los criterios son los aspectos concretos que se evalúan. Cada uno tiene un peso (%) que indica su importancia. La suma de todos los pesos debe ser exactamente 100%."
            side="right"
          />
        </div>

        {scale.criteria.map((crit, idx) => (
          <div
            key={idx}
            className="flex justify-between items-center text-sm p-2 bg-muted/30 rounded"
          >
            <span>{crit.name}</span>
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground text-xs font-mono shrink-0">
                Peso: {crit.weight}%
              </span>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                onClick={() => onDeleteCriterion(idx)}
                title="Eliminar criterio"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}

        {scale.criteria.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">
            No hay criterios en este barémo. Añade al menos uno.
          </p>
        ) : (
          <div className="flex justify-end pt-2 mt-2 border-t border-border/50">
            <span
              className={`text-xs font-semibold ${
                currentTotalWeight === 100
                  ? "text-green-600 dark:text-green-500"
                  : "text-muted-foreground"
              }`}
            >
              Suma total: {currentTotalWeight}% / 100%
              {currentTotalWeight === 100 && " ✓"}
            </span>
          </div>
        )}
      </div>

      {/* Add criterion form */}
      <div className="flex flex-wrap items-end gap-2 pl-4">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Nombre del criterio (Ej: Innovación)"
            className="h-8 text-sm"
            value={newCriterion.name}
            onChange={(e) =>
              setNewCriterion({ ...newCriterion, name: e.target.value })
            }
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
        </div>
        <div className="w-24 relative">
          <Input
            type="number"
            min="1"
            max={remainingWeight > 0 ? remainingWeight : 1}
            step="1"
            placeholder="Peso"
            className="h-8 text-sm pr-6"
            value={newCriterion.weight}
            onChange={(e) =>
              setNewCriterion({
                ...newCriterion,
                weight: parseFloat(e.target.value) || 0,
              })
            }
          />
          <span className="absolute right-2 top-1.5 text-xs text-muted-foreground pointer-events-none">
            %
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="secondary" className="h-8" onClick={handleAdd}>
            Añadir
          </Button>
          <HelpTooltip
            text={`Quedan ${remainingWeight}% disponibles. La suma de todos los criterios debe llegar exactamente al 100%.`}
            side="left"
          />
        </div>
      </div>
    </div>
  );
}
