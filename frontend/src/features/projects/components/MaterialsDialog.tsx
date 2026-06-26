import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { type Material, type Project, storageApi } from "@/services/api";

export default function MaterialsDialog({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const [existing, setExisting] = useState<Material[]>([]);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    storageApi
      .getProjectMaterials(project.id)
      .then((res) => setExisting(Array.isArray(res.data) ? res.data : []))
      .catch(() => setExisting([]))
      .finally(() => setLoadingExisting(false));
  }, [project.id]);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => f.name + f.size));
      const next = Array.from(incoming).filter(
        (f) => !existing.has(f.name + f.size),
      );
      return [...prev, ...next];
    });
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, []);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const handleDelete = async (materialId: string) => {
    setDeletingId(materialId);
    try {
      await storageApi.deleteMaterial(materialId);
      setExisting((prev) => prev.filter((m) => m.id !== materialId));
      toast.success("Material eliminado.");
    } catch {
      toast.error("Error al eliminar el material.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    try {
      await Promise.all(
        files.map((f) => storageApi.uploadProjectMaterial(project.id, f)),
      );
      toast.success(
        files.length === 1
          ? "Archivo subido correctamente."
          : `${files.length} archivos subidos correctamente.`,
      );
      onClose();
    } catch {
      toast.error("Error al subir los archivos.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subir Materiales</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {project.title} — Adjunta archivos del proyecto. Máx. 25 MB por
            archivo.
          </p>
        </DialogHeader>

        <div
          className={`border-2 border-dashed rounded-lg p-10 flex flex-col items-center gap-2 cursor-pointer transition-colors ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/30"
          }`}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium">Arrastra archivos aquí</p>
          <p className="text-xs text-muted-foreground">
            o haz clic para seleccionar
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {loadingExisting ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Cargando
            materiales...
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Ya subidos
            </p>
            {existing.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                No hay materiales subidos todavía.
              </p>
            ) : (
              <ul className="text-sm space-y-1 max-h-28 overflow-y-auto">
                {existing.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center gap-2 text-muted-foreground"
                  >
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate flex-1 hover:text-foreground hover:underline"
                    >
                      {m.name || m.url.split("/").pop()}
                    </a>
                    {m.size > 0 && (
                      <span className="shrink-0 text-xs">
                        {(m.size / 1024).toFixed(0)} KB
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      disabled={deletingId === m.id}
                      className="shrink-0 hover:text-destructive transition-colors disabled:opacity-50"
                    >
                      {deletingId === m.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {files.length > 0 && (
          <ul className="text-sm space-y-1 max-h-32 overflow-y-auto">
            {files.map((f, i) => (
              <li
                key={i}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <span className="truncate flex-1">{f.name}</span>
                <span className="shrink-0 text-xs">
                  {(f.size / 1024).toFixed(0)} KB
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFiles((prev) => prev.filter((_, j) => j !== i))
                  }
                  className="shrink-0 hover:text-destructive transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={uploading}>
            Cancelar
          </Button>
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
            className="gap-1.5"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Subiendo…" : "Subir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
