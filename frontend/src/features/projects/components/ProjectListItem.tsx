import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, CheckCircle, Clock } from "lucide-react";
import { type Project } from "@/services/api";
import { useProjectFirstImage } from "@/hooks/useProjectFirstImage";

interface Props {
  project: Project;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onVote: () => void;
}

export default function ProjectListItem({
  project,
  index,
  isActive,
  onSelect,
  onVote,
}: Props) {
  const imageUrl = useProjectFirstImage(project.id);

  return (
    <Card
      className="group pb-1 flex flex-col overflow-hidden border-border/50 pt-0 shadow-sm hover:shadow-xl hover:shadow-black/30 hover:-translate-y-0.5 hover:border-border/80 transition-all duration-300 animate-fade-up bg-card"
      style={{ animationDelay: `${80 + index * 80}ms` }}
    >
      <div
        className="relative h-50 w-full overflow-hidden bg-muted cursor-pointer"
        onClick={onSelect}
      >
        {imageUrl && (
          <>
            <img
              src={imageUrl}
              alt={project.title}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </>
        )}
      </div>
      <CardHeader className="pb-1 pt-2 cursor-pointer" onClick={onSelect}>
        <CardTitle className="text-[17px] font-bold leading-snug group-hover:text-primary transition-colors duration-200 line-clamp-2">
          {project.title}
        </CardTitle>
        <CardDescription className="flex items-center gap-1.5 text-xs">
          <Clock className="h-3 w-3" />
          {new Date(project.createdAt).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </CardDescription>
      </CardHeader>

      <CardContent
        className="flex-1 cursor-pointer pt-1 pb-2"
        onClick={onSelect}
      >
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {project.description}
        </p>
      </CardContent>

      <CardFooter className="border-t border-border/40 bg-muted/20 justify-between [.border-t]:pt-4 pb-3 px-5">
        {isActive && (
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-primary hover:bg-primary/10 text-[13px] font-medium"
            onClick={(e) => {
              e.stopPropagation();
              onVote();
            }}
          >
            <CheckCircle className="h-4 w-4" />
            Votar
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-[13px] border-border/60 hover:border-primary/50 hover:bg-primary/8 hover:text-primary transition-all ml-auto"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          Detalles
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
