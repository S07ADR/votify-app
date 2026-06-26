import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, UserMinus, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { type Project, type User, projectsApi } from "@/services/api";

export default function MembersDialog({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [originalMemberIds, setOriginalMemberIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersRes, membersRes] = await Promise.all([
          projectsApi.getEligibleMembers(project.id),
          projectsApi.getMembers(project.id),
        ]);
        setAllUsers(usersRes.data);
        const ids = membersRes.data.map((u: User) => u.id);
        setMemberIds(ids);
        setOriginalMemberIds(ids);
      } catch {
        toast.error("Error al cargar los miembros.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [project.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const toAdd = memberIds.filter((id) => !originalMemberIds.includes(id));
      const toRemove = originalMemberIds.filter((id) => !memberIds.includes(id));
      await Promise.all([
        ...toAdd.map((userId) => projectsApi.addMember(project.id, userId)),
        ...toRemove.map((userId) => projectsApi.removeMember(project.id, userId)),
      ]);
      toast.success("Miembros actualizados.");
      onClose();
    } catch (err: any) {
      setSaveError(err.message || "Error al guardar los miembros.");
    } finally {
      setSaving(false);
    }
  };

  const assignedUsers = allUsers.filter((u) => memberIds.includes(u.id));
  const availableUsers = allUsers.filter(
    (u) =>
      !memberIds.includes(u.id) &&
      (u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Gestionar Miembros</DialogTitle>
          <p className="text-sm text-muted-foreground">{project.title}</p>
        </DialogHeader>

        {loading ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Cargando...</p>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Miembros asignados ({memberIds.length})</Label>
              {assignedUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground italic py-1">Sin miembros asignados.</p>
              ) : (
                <div className="space-y-1.5">
                  {assignedUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between px-3 py-2 rounded-lg border bg-muted/30"
                    >
                      <div>
                        <p className="text-sm font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setMemberIds((prev) => prev.filter((id) => id !== u.id))}
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Añadir participante</Label>
              <Input
                placeholder="Buscar por nombre o email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {availableUsers.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-3">
                    {search ? "Sin resultados." : "Todos los usuarios ya están asignados."}
                  </p>
                ) : (
                  availableUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between px-3 py-2 rounded-lg border hover:bg-muted/20 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-primary hover:bg-primary/10"
                        onClick={() => setMemberIds((prev) => [...prev, u.id])}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {saveError && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving || loading}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
