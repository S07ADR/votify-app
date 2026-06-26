import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Upload, Users } from "lucide-react";
import { type Project } from "@/services/api";
import DownloadCertificateButton from "./DownloadCertificateButton";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { useProjectFirstImage } from "@/hooks/useProjectFirstImage";

interface Props {
  project: Project;
  badge: string;
  onDelete: () => void;
  onMembers: () => void;
  onMaterials: () => void;
  onEdit?: () => void;
  showCertificate?: boolean;
}

export default function ProjectCard({
  project,
  badge,
  onEdit,
  onDelete,
  onMembers,
  onMaterials,
  showCertificate = false,
}: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const imageUrl = useProjectFirstImage(project.id);

  return (
    <>
      <Card className="flex flex-col border-border/50 overflow-hidden pt-0">
        <div className="relative h-45 w-full overflow-hidden bg-muted">
          {imageUrl && (
            <>
              <img
                src={imageUrl}
                alt={project.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </>
          )}
        </div>
        <CardHeader className="pb-2 pt-0">
          <div className="flex items-start justify-between">
            <Badge variant="secondary" className="text-[11px] w-fit">
              {badge}
            </Badge>
            <div className="flex gap-1 -mt-1 -mr-1">
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={onEdit}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <CardTitle className="text-base leading-snug mt-1 mb-2">
            {project.title}
          </CardTitle>
          {project.description ? (
            <CardDescription className="line-clamp-4">
              {project.description}
            </CardDescription>
          ) : (
            <CardDescription className="italic">
              Sin descripción.
            </CardDescription>
          )}
        </CardHeader>
        <CardFooter className="border-t border-border/40 pt-1 gap-2 mt-auto">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={onMembers}
          >
            <Users className="h-3.5 w-3.5" />
            Miembros
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={onMaterials}
          >
            <Upload className="h-3.5 w-3.5" />
            Materiales
          </Button>
          {showCertificate && <DownloadCertificateButton projectId={project.id} className="flex-1" />}
        </CardFooter>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="¿Eliminar proyecto?"
        description={
          <span>
            Estás a punto de eliminar <strong className="text-foreground">"{project.title}"</strong>.<br />Esta acción <span className="text-orange-500">es permanente</span> y <span className="text-orange-500">no se puede deshacer</span>.
          </span>
        }
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          setConfirmOpen(false);
          onDelete();
        }}
      />
    </>
  );
}
