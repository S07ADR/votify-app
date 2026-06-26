import { useEffect, useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Download, File, FileImage, FileText, Loader2 } from "lucide-react";
import { type Material, storageApi } from "@/services/api";
import { Project } from "./ProjectsList";

type ProjectDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  onVoteClick: () => void;
  isActive?: boolean;
};

function isImage(m: Material) {
  if (m.fileType?.startsWith("image/")) return true;
  const ext = (m.name || m.url).split(".").pop()?.toLowerCase() ?? "";
  return ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext);
}

function FileIcon({ m }: { m: Material }) {
  const ext = (m.name || m.url).split(".").pop()?.toLowerCase() ?? "";
  if (isImage(m))
    return <FileImage className="h-5 w-5 shrink-0 text-blue-500" />;
  if (ext === "pdf")
    return <FileText className="h-5 w-5 shrink-0 text-red-500" />;
  return <File className="h-5 w-5 shrink-0 text-orange-500" />;
}

function formatSize(bytes: number) {
  if (!bytes) return "";
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export default function ProjectDrawer({
  isOpen,
  onClose,
  project,
  onVoteClick,
  isActive = false,
}: ProjectDrawerProps) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);

  useEffect(() => {
    if (!project) return;
    setMaterials([]);
    setLoadingMaterials(true);
    storageApi.getProjectMaterials(project.id)
      .then((res) => setMaterials(Array.isArray(res.data) ? res.data : []))
      .catch(() => setMaterials([]))
      .finally(() => setLoadingMaterials(false));
  }, [project?.id]);

  if (!project) return null;

  const images = materials.filter(isImage);
  const docs = materials.filter((m) => !isImage(m));

  return (
    <Drawer open={isOpen} onOpenChange={onClose} direction="right">
      <DrawerContent className="flex flex-col bg-background shadow-2xl sm:!max-w-lg">
        <DrawerHeader className="text-left border-b border-border/40 pb-4">
          <DrawerTitle className="text-3xl font-bold">
            {project.title}
          </DrawerTitle>
          <DrawerDescription className="text-base mt-2">
            <span className="block text-sm">
              Fecha:{" "}
              {new Date(project.createdAt).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-3">Descripción</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {project.description}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-3">Materiales</h3>
            {loadingMaterials ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Cargando...
              </div>
            ) : materials.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                Este proyecto no tiene materiales subidos.
              </p>
            ) : (
              <div className="space-y-3">
                {images.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg overflow-hidden border border-border/40"
                  >
                    <img
                      src={m.url}
                      alt={m.name}
                      className="w-full object-cover max-h-48 bg-muted"
                    />
                    <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                      <FileImage className="h-4 w-4 shrink-0 text-blue-500" />
                      <span className="truncate flex-1">
                        {m.name || m.url.split("/").pop()}
                      </span>
                      {m.size > 0 && (
                        <span className="shrink-0 text-xs">
                          {formatSize(m.size)}
                        </span>
                      )}
                      <a
                        href={m.url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 hover:text-foreground transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))}
                {docs.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-border/40 text-sm text-muted-foreground"
                  >
                    <FileIcon m={m} />
                    <span className="truncate flex-1">
                      {m.name || m.url.split("/").pop()}
                    </span>
                    {m.size > 0 && (
                      <span className="shrink-0 text-xs">
                        {formatSize(m.size)}
                      </span>
                    )}
                    <a
                      href={m.url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 hover:text-foreground transition-colors"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DrawerFooter className="flex-col sm:flex-row sm:justify-between gap-3 border-t border-border/40 p-5">
          <DrawerClose asChild>
            <Button variant="outline" className="w-full sm:w-auto">
              Cancelar
            </Button>
          </DrawerClose>
          {isActive && (
            <Button
              onClick={() => {
                onClose();
                onVoteClick();
              }}
              className="w-full sm:w-auto"
            >
              Votar por este Proyecto
            </Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
