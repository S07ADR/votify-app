import { useState } from "react";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const GUIDE = [
  {
    step: 1,
    title: "Detalles del Evento",
    icon: "📋",
    body: "Define el nombre, descripción y fechas del evento. Estos son los datos principales que verán todos los participantes.",
    tips: [
      "El nombre debe ser claro y descriptivo (ej: 'Hackathon Innovación 2026').",
      "La fecha de fin del evento es el límite máximo para cualquier votación.",
      "La descripción es opcional pero ayuda a los participantes a entender el propósito.",
      "En modo edición también puedes cambiar el estado: Borrador, Activo o Cerrado.",
    ],
  },
  {
    step: 2,
    title: "Categorías",
    icon: "🏷️",
    body: "Las categorías agrupan los proyectos o trabajos que compiten entre sí. Cada categoría puede tener su propio sistema de votación independiente.",
    tips: [
      "Ejemplo: 'Mejor App Web', 'Mejor Diseño UI', 'Más Innovador'.",
      "Puedes añadir varias categorías para distintos tipos de concurso.",
      "Los proyectos se inscriben en una categoría específica al registrarse.",
      "Las categorías sin sistema de votación no recibirán puntuaciones.",
    ],
  },
  {
    step: 3,
    title: "Barémos y Criterios",
    icon: "⚖️",
    body: "Un barémo es la escala de evaluación de una categoría. Los criterios son los aspectos concretos que se puntúan, cada uno con un peso (%) que determina su importancia.",
    tips: [
      "Expande una categoría y haz clic en 'Habilitar Votaciones y Barémos'.",
      "Configura las fechas de votación dentro del rango del evento.",
      "Elige quién puede votar: Jurado (evaluadores), Público o Competidores.",
      "Añade criterios como 'Innovación (30%)', 'Impacto (40%)', 'Ejecución (30%)'.",
      "La suma de todos los pesos de los criterios debe ser exactamente 100%.",
      "El 'autovoto' permite a los participantes votar por su propio proyecto.",
    ],
  },
  {
    step: 4,
    title: "Revisar y Guardar",
    icon: "✅",
    body: "Revisa el resumen completo de la configuración antes de guardar. Comprueba que todo esté correcto.",
    tips: [
      "Verifica que los pesos de los criterios sumen 100% en cada barémo.",
      "Asegúrate de que las fechas de votación estén dentro del rango del evento.",
      "Una vez creado, podrás editar el evento desde el Panel de Control.",
      "Puedes cambiar el estado a 'Activo' cuando quieras abrir el evento.",
    ],
  },
];

export default function EventHelpGuide() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 text-muted-foreground hover:text-foreground shrink-0"
        onClick={() => setOpen(true)}
      >
        <HelpCircle className="h-4 w-4" />
        <span className="hidden sm:inline text-xs">Ayuda</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Guía de configuración del evento</DialogTitle>
            <DialogDescription>
              Sigue estos pasos para crear y configurar tu evento correctamente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {GUIDE.map((item) => (
              <div key={item.step} className="rounded-xl border p-4 space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                    {item.step}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">
                      {item.icon} {item.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
                <ul className="space-y-1.5 pl-10">
                  {item.tips.map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <span className="text-primary mt-0.5 shrink-0 font-bold">›</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
