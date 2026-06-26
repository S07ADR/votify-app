import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogFooter } from "@/components/ui/dialog";

interface Props {
  criteria: any[];
  criterionValues: Record<string, string>;
  comment: string;
  onCriterionChange: (id: string, val: string) => void;
  onCommentChange: (val: string) => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function VoteForm({
  criteria, criterionValues, comment,
  onCriterionChange, onCommentChange, onCancel, onSubmit,
}: Props) {
  return (
    <form onSubmit={onSubmit}>
      <div className="flex flex-col gap-6 py-4">
        {criteria.map((c) => (
          <div className="flex flex-col gap-2" key={c.id}>
            <Label htmlFor={`crit-${c.id}`}>
              {c.name} {c.weight !== 1.0 && `(Peso: ${c.weight})`}
            </Label>
            <Input
              id={`crit-${c.id}`}
              type="number"
              min="0"
              max="10"
              step="any"
              value={criterionValues[c.id] ?? ""}
              onChange={(e) => onCriterionChange(c.id, e.target.value)}
              placeholder="Ejemplo: 8.5"
              required
            />
          </div>
        ))}

        <div className="flex flex-col gap-2">
          <Label htmlFor="comment">Comentario</Label>
          <Textarea
            id="comment"
            value={comment}
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder="Me encantó el proyecto..."
            required
          />
        </div>
      </div>

      <DialogFooter className="sm:justify-between items-center flex-col sm:flex-row gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="w-full sm:w-auto">
          Cancelar
        </Button>
        <Button type="submit" className="w-full sm:w-auto" disabled={criteria.length === 0}>
          Confirmar Voto
        </Button>
      </DialogFooter>
    </form>
  );
}
