import { Badge } from "@/components/ui/badge";

interface Props {
  categoryName: string;
  statusText: string;
  statusColor: string;
}

export default function CategoryHero({ categoryName, statusText, statusColor }: Props) {
  return (
    <div className="mb-10 animate-fade-up" style={{ animationDelay: "0ms" }}>
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <Badge
          variant="outline"
          className={`${statusColor} font-medium tracking-wide uppercase text-[11px] px-3 py-1 transition-colors`}
        >
          {statusText}
        </Badge>
        {categoryName && (
          <h2 className="text-xl sm:text-2xl font-bold text-foreground/90 border-l-2 border-primary/30 pl-3 tracking-tight">
            {categoryName}
          </h2>
        )}
      </div>
      <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-4 leading-[1.05]">
        Proyectos
        <br />
        <span className="text-primary">Destacados</span>
      </h1>
      <p className="text-base text-muted-foreground max-w-xl leading-relaxed">
        Descubre y apoya las iniciativas que marcarán la diferencia. Tu voto decide qué proyecto se hace realidad.
      </p>
    </div>
  );
}
