import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { projectsApi } from "@/services/api";

interface Props {
  open: boolean;
  categoryId: string;
  onOpenChange: (open: boolean) => void;
}

export default function InscribeDialog({ open, categoryId, onOpenChange }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    try {
      await projectsApi.create({ title: title.trim(), description: description.trim(), categoryId });
      setSuccess(true);
      setTitle("");
      setDescription("");
      setTimeout(() => {
        onOpenChange(false);
        setSuccess(false);
      }, 1500);
    } catch (err: any) {
      toast.error(err.message || "No se pudo crear el proyecto.");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Inscribirse con un proyecto</DialogTitle>
        </DialogHeader>
        {success ? (
          <p className="py-4 text-center text-sm text-emerald-600 dark:text-emerald-400">
            ¡Proyecto creado! Ya eres competidor en este evento.
          </p>
        ) : (
          <>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="inscribe-title">Nombre del proyecto</Label>
                <Input
                  id="inscribe-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Mi proyecto"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="inscribe-desc">Descripción</Label>
                <Textarea
                  id="inscribe-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe tu proyecto..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button onClick={handleSubmit} disabled={!title.trim() || loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Crear proyecto
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
