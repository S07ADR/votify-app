import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const WIZARD_STEPS = [
  { label: "Detalles", sublabel: "Nombre y fechas" },
  { label: "Categorías", sublabel: "Grupos del evento" },
  { label: "Barémos", sublabel: "Escalas y criterios" },
  { label: "Revisar", sublabel: "Confirmar y guardar" },
];

interface Props {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export default function EventStepIndicator({ currentStep, onStepClick }: Props) {
  return (
    <nav className="w-full" aria-label="Progreso de configuración">
      <ol className="flex items-center w-full">
        {WIZARD_STEPS.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const clickable = !!onStepClick;

          return (
            <li key={index} className="flex-1 flex items-center min-w-0">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick!(index)}
                className={cn(
                  "flex flex-col items-center gap-1 w-full",
                  clickable
                    ? "cursor-pointer hover:opacity-80"
                    : "cursor-default pointer-events-none",
                )}
              >
                <div
                  className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-200",
                    isCompleted &&
                      "bg-primary border-primary text-primary-foreground",
                    isActive &&
                      "bg-background border-primary text-primary ring-2 ring-primary/20",
                    !isCompleted &&
                      !isActive &&
                      "bg-muted border-muted-foreground/30 text-muted-foreground",
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <div className="hidden sm:flex flex-col items-center text-center">
                  <span
                    className={cn(
                      "text-xs font-medium leading-tight",
                      isActive
                        ? "text-primary"
                        : isCompleted
                          ? "text-foreground"
                          : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground hidden lg:block leading-tight">
                    {step.sublabel}
                  </span>
                </div>
              </button>
              {index < WIZARD_STEPS.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-px mx-2 transition-colors duration-200",
                    index < currentStep ? "bg-primary" : "bg-border",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
