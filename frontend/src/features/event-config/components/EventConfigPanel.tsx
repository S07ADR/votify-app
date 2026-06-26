import { useState } from "react";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEventFormState } from "../hooks/useEventFormState";
import { useEventLoader } from "../hooks/useEventLoader";
import { useEventActions } from "../hooks/useEventActions";
import EventDetailsForm from "./EventDetailsForm";
import CategorySection from "./CategorySection";
import EventActionBar from "./EventActionBar";
import EventStepIndicator from "./EventStepIndicator";
import EventHelpGuide from "./EventHelpGuide";
import EventReviewStep from "./EventReviewStep";

const TOTAL_STEPS = 4;

const STEP_TITLES = [
  "Rellena los detalles básicos del evento.",
  "Añade las categorías que agruparán los proyectos.",
  "Configura el sistema de votación y los barémos de cada categoría.",
  "Revisa la configuración completa antes de guardar.",
];

export default function EventConfigPanel({
  isEditMode = false,
  eventId,
  onSuccess,
  onSaved,
  onDelete,
  sectionFilter,
}: {
  isEditMode?: boolean;
  eventId?: string;
  onSuccess?: (createdEventId: string) => void;
  onSaved?: () => void;
  onDelete?: () => void;
  sectionFilter?: "details" | "categories";
}) {
  const [currentStep, setCurrentStep] = useState(0);

  const formState = useEventFormState();
  const { isLoading, snapshotRef, reload } = useEventLoader(
    isEditMode,
    eventId,
    formState,
  );
  const { isSaving, handleSave, handleDelete } = useEventActions({
    isEditMode,
    eventId,
    formState,
    snapshotRef,
    reload,
    onSuccess,
    onSaved,
    onDelete,
  });

  const isBlocked = isSaving || isLoading;

  const goNext = () => setCurrentStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  const goPrev = () => setCurrentStep((s) => Math.max(s - 1, 0));

  // Edit mode: render based on sectionFilter (or both if not specified)
  if (isEditMode) {
    const showDetails = !sectionFilter || sectionFilter === "details";
    const showCategories = !sectionFilter || sectionFilter === "categories";

    return (
      <div className="space-y-8 pb-8">
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground p-4 border rounded-lg bg-muted/20">
            <Loader2 className="h-4 w-4 animate-spin" />
            Cargando datos del evento…
          </div>
        )}

        {showDetails && (
          <>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Edita los campos que necesites y guarda los cambios.
              </p>
              <EventHelpGuide />
            </div>
            <EventDetailsForm
              formState={formState}
              isEditMode={isEditMode}
              disabled={isBlocked}
            />
          </>
        )}

        {showCategories && (
          <CategorySection
            categories={formState.categories}
            disabled={isBlocked}
            isLoading={isLoading}
            formState={formState}
          />
        )}

        <EventActionBar
          isEditMode={isEditMode}
          isSaving={isSaving}
          isLoading={isLoading}
          eventName={formState.name}
          onSave={handleSave}
          onDelete={showDetails ? handleDelete : undefined}
        />
      </div>
    );
  }

  // Create mode: step-by-step wizard
  return (
    <div className="space-y-6 pb-4">
      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground p-4 border rounded-lg bg-muted/20">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cargando datos del evento…
        </div>
      )}

      {/* Step indicator + help button */}
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <EventStepIndicator
            currentStep={currentStep}
            onStepClick={setCurrentStep}
          />
        </div>
        <div className="shrink-0 mt-1">
          <EventHelpGuide />
        </div>
      </div>

      {/* Step hint */}
      <p className="text-xs text-muted-foreground border-l-2 border-primary/40 pl-3 italic">
        {STEP_TITLES[currentStep]}
      </p>

      {/* Step content */}
      <div className="min-h-[280px]">
        {currentStep === 0 && (
          <EventDetailsForm
            formState={formState}
            isEditMode={false}
            disabled={isBlocked}
          />
        )}

        {currentStep === 1 && (
          <CategorySection
            categories={formState.categories}
            disabled={isBlocked}
            isLoading={isLoading}
            formState={formState}
            showAddForm
          />
        )}

        {currentStep === 2 && (
          <CategorySection
            categories={formState.categories}
            disabled={isBlocked}
            isLoading={isLoading}
            formState={formState}
            showAddForm={false}
            defaultExpanded
          />
        )}

        {currentStep === 3 && <EventReviewStep formState={formState} />}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={goPrev}
          disabled={currentStep === 0 || isBlocked}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </Button>

        {currentStep < TOTAL_STEPS - 1 ? (
          <Button
            type="button"
            size="sm"
            onClick={goNext}
            disabled={isBlocked}
            className="gap-2"
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            size="sm"
            className="gap-2 px-6"
            onClick={handleSave}
            disabled={isBlocked}
          >
            {isBlocked && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSaving ? "Guardando…" : "Crear Evento"}
          </Button>
        )}
      </div>
    </div>
  );
}
