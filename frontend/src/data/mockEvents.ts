export const MOCK_EVENTS = [
  {
    id: "1",
    title: "Hackathon Innovación 2026",
    description:
      "Evento central para el desarrollo de soluciones tecnológicas innovadoras en 48 horas.",
    status: "VOTACION" as const,
    startDate: "2026-03-20T10:00:00Z",
    endDate: "2026-03-22T20:00:00Z",
    participantsCount: 45,
  },
  {
    id: "2",
    title: "Premios Startup Sostenible",
    description:
      "Reconocimiento a las iniciativas empresariales con mayor impacto ecológico y social de este año.",
    status: "CONFIGURACION" as const,
    startDate: "2026-04-15T08:00:00Z",
    endDate: "2026-04-30T18:00:00Z",
    participantsCount: 120,
  },
  {
    id: "3",
    title: "Concurso Anual de Robótica",
    description:
      "Exposición y competencia internacional de proyectos de automatización y robótica.",
    status: "CERRADO" as const,
    startDate: "2026-01-10T09:00:00Z",
    endDate: "2026-01-15T18:00:00Z",
    participantsCount: 82,
  },
];

export type MockEvent = (typeof MOCK_EVENTS)[number];
export type EventStatus = MockEvent["status"];
