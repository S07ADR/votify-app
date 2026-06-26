import type { UseEventFormState } from "../hooks/useEventFormState";

interface Props {
  formState: UseEventFormState;
}

function formatDateTime(dt: string) {
  if (!dt) return "—";
  try {
    return new Date(dt).toLocaleString("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return dt;
  }
}

const VOTER_LABELS: Record<string, string> = {
  jurado: "Jurado",
  publico: "Público",
  competidor: "Competidor",
};

export default function EventReviewStep({ formState }: Props) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-base">Resumen de configuración</h3>
        <span className="text-xs text-muted-foreground">
          Revisa todo antes de guardar
        </span>
      </div>

      {/* Event details */}
      <div className="bg-muted/10 p-4 rounded-xl border space-y-3">
        <h4 className="font-semibold text-sm flex items-center gap-2">
          📋 Detalles del Evento
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Nombre</p>
            <p className="font-medium">
              {formState.name || (
                <span className="text-muted-foreground italic">Sin nombre</span>
              )}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Estado</p>
            <p className="font-medium capitalize">
              {formState.status === "DRAFT"
                ? "Borrador"
                : formState.status === "ACTIVE"
                  ? "Activo"
                  : formState.status === "CLOSED"
                    ? "Cerrado"
                    : "Borrador"}
            </p>
          </div>
          {formState.description && (
            <div className="sm:col-span-2 space-y-0.5">
              <p className="text-xs text-muted-foreground">Descripción</p>
              <p className="text-sm">{formState.description}</p>
            </div>
          )}
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Inicio del evento</p>
            <p>{formatDateTime(formState.startDate)}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Fin del evento</p>
            <p>{formatDateTime(formState.endDate)}</p>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        <h4 className="font-semibold text-sm flex items-center gap-2">
          🏷️ Categorías
          <span className="text-xs font-normal text-muted-foreground">
            ({formState.categories.length})
          </span>
        </h4>

        {formState.categories.length === 0 ? (
          <p className="text-sm text-muted-foreground italic p-4 border border-dashed rounded-xl text-center">
            No hay categorías configuradas. Vuelve al paso anterior para añadirlas.
          </p>
        ) : (
          <div className="space-y-3">
            {formState.categories.map((cat) => {
              const session = cat.votingSession;
              const scale = session?.scales?.[0];
              const totalWeight =
                scale?.criteria.reduce((s, c) => s + (c.weight || 0), 0) ?? 0;

              return (
                <div key={cat.name} className="border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">{cat.name}</span>
                    {session ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-600 border border-green-500/20 font-medium">
                        Votación activa
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border font-medium">
                        Sin votación
                      </span>
                    )}
                  </div>

                  {session && (
                    <div className="ml-3 pl-3 border-l-2 border-muted space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="space-y-0.5">
                          <p className="text-muted-foreground">Inicio votación</p>
                          <p>{formatDateTime(session.startTime)}</p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-muted-foreground">Fin votación</p>
                          <p>{formatDateTime(session.endTime)}</p>
                        </div>
                      </div>

                      <div className="text-xs space-y-0.5">
                        <p className="text-muted-foreground">Votantes autorizados</p>
                        <p>
                          {(session.allowedVoters ?? []).length > 0
                            ? session.allowedVoters!
                                .map((v) => VOTER_LABELS[v] ?? v)
                                .join(", ")
                            : "Ninguno configurado"}
                        </p>
                      </div>

                      {session.canVoteOwnProject && (
                        <p className="text-xs text-muted-foreground">
                          ✓ Autovoto permitido
                        </p>
                      )}

                      {scale ? (
                        <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                          <p className="text-xs font-medium">
                            ⚖️ Barémo: {scale.description}
                          </p>
                          {scale.criteria.length === 0 ? (
                            <p className="text-xs text-muted-foreground italic">
                              Sin criterios definidos.
                            </p>
                          ) : (
                            <>
                              <ul className="space-y-1">
                                {scale.criteria.map((crit, ci) => (
                                  <li
                                    key={ci}
                                    className="text-xs flex justify-between items-center"
                                  >
                                    <span>{crit.name}</span>
                                    <span className="text-muted-foreground font-mono">
                                      {crit.weight}%
                                    </span>
                                  </li>
                                ))}
                              </ul>
                              <div className="flex justify-between items-center border-t pt-1.5">
                                <span className="text-xs text-muted-foreground">
                                  Suma total
                                </span>
                                <span
                                  className={`text-xs font-semibold ${
                                    totalWeight === 100
                                      ? "text-green-600"
                                      : "text-destructive"
                                  }`}
                                >
                                  {totalWeight}% / 100%
                                  {totalWeight !== 100 && " ⚠️"}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground italic">
                          Sin barémo configurado.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
