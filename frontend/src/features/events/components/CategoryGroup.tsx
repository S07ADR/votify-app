import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { type Category, type VotingSession } from "@/services/api";
import { getCategoryStatus } from "@/utils";

interface CategoryWithStatus extends Category {
  statusInfo: ReturnType<typeof getCategoryStatus>;
}

interface Props {
  title: string;
  categories: CategoryWithStatus[];
  eventId: string;
}

export default function CategoryGroup({ title, categories, eventId }: Props) {
  const navigate = useNavigate();

  if (categories.length === 0) return null;

  return (
    <div className="mb-4">
      <h3 className="text-lg font-semibold mb-4 text-foreground/90 border-b pb-2">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            onClick={() => navigate(`/eventos/${eventId}/categorias/${cat.id}`)}
            className="bg-card border rounded-xl p-5 cursor-pointer hover:shadow-md transition-all hover:border-primary/50 group flex flex-col h-full"
          >
            <div className="flex justify-between items-start mb-3 gap-2">
              <h4 className="text-lg font-bold group-hover:text-primary transition-colors leading-tight">
                {cat.name}
              </h4>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <Badge variant="secondary" className="font-normal text-[10px] px-1.5 py-0 h-4">
                  Categoría
                </Badge>
                <Badge
                  variant="outline"
                  className={`font-medium text-[10px] px-1.5 py-0 h-4 ${cat.statusInfo.color}`}
                >
                  {cat.statusInfo.text}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-auto">Ver proyectos y detalles</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export type { CategoryWithStatus };
export { getCategoryStatus };
export type { VotingSession };
