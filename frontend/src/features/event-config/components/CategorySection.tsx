import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { type CategoryPayload } from "@/services/api";
import CategoryRow from "./CategoryRow";
import { type UseEventFormState } from "../hooks/useEventFormState";
import HelpTooltip from "./HelpTooltip";

interface Props {
  categories: CategoryPayload[];
  disabled: boolean;
  isLoading: boolean;
  formState: UseEventFormState;
  showAddForm?: boolean;
  defaultExpanded?: boolean;
}

export default function CategorySection({
  categories,
  disabled,
  isLoading,
  formState,
  showAddForm = true,
  defaultExpanded = false,
}: Props) {
  const [newCatName, setNewCatName] = useState("");

  const handleAdd = () => {
    if (formState.addCategory(newCatName)) {
      setNewCatName("");
    } else {
      toast.error("El nombre de la categoría es inválido o ya existe.");
    }
  };

  return (
    <div className="space-y-4 px-4 py-3">
      {showAddForm && (
        <div className="flex gap-3 items-end">
          <div className="flex-1 space-y-2">
            <Label className="flex items-center gap-1">
              Nueva Categoría
              <HelpTooltip
                text="Las categorías agrupan los proyectos que compiten entre sí. Cada una puede tener su propio barémo y sistema de votación independiente."
                side="right"
              />
            </Label>
            <Input
              placeholder="Ej: Innovación Tecnológica"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              disabled={disabled}
            />
          </div>
          <Button onClick={handleAdd} disabled={disabled} className="gap-2">
            <Plus className="h-4 w-4" /> Añadir
          </Button>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-base flex items-center gap-1">
            Categorías
            <HelpTooltip
              text="Expande cada categoría para configurar sus fechas de votación, roles de votante y barémo de evaluación."
              side="right"
            />
          </h3>
          <span className="text-sm text-muted-foreground">
            {categories.length} en total
          </span>
        </div>

        {!showAddForm && categories.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground p-4 text-center border border-dashed rounded-lg">
            No hay categorías. Vuelve al paso anterior para añadirlas.
          </p>
        )}

        {showAddForm && categories.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground p-4 text-center border border-dashed rounded-lg">
            No hay categorías aún.
          </p>
        )}

        {categories.map((cat) => (
          <CategoryRow
            key={cat.name}
            cat={cat}
            defaultExpanded={defaultExpanded}
            onDelete={(e) => {
              e.stopPropagation();
              formState.deleteCategory(cat.name);
            }}
            onUpdateDates={(start, end) =>
              formState.updateDates(cat.name, start, end)
            }
            onUpdateAllowedVoters={(voters) =>
              formState.updateAllowedVoters(cat.name, voters)
            }
            onUpdateCanVoteOwnProject={(value) =>
              formState.updateCanVoteOwnProject(cat.name, value)
            }
            onUpdateVotingType={(type) =>
              formState.updateVotingType(cat.name, type)
            }
            onCloseVoting={() => formState.closeVoting(cat.name)}
            onExtend24h={() => formState.extend24h(cat.name)}
            onAddScale={(desc) => formState.addScale(cat.name, desc)}
            onDeleteScale={(scaleIndex) =>
              formState.deleteScale(cat.name, scaleIndex)
            }
            onRenameScale={(scaleIndex, desc) =>
              formState.renameScale(cat.name, scaleIndex, desc)
            }
            onAddCriterion={(scaleIndex, crit) =>
              formState.addCriterion(cat.name, scaleIndex, crit)
            }
            onDeleteCriterion={(scaleIndex, critIndex) =>
              formState.deleteCriterion(cat.name, scaleIndex, critIndex)
            }
            eventEndDate={formState.endDate}
          />
        ))}
      </div>
    </div>
  );
}
