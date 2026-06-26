import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { formatDate } from "@/utils";
import {
  Card,
  CardContent,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, FolderOpen, Users } from "lucide-react";
import { eventsApi, type Event } from "@/services/api";

const getStatusBadge = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return (
        <Badge className="bg-primary hover:bg-primary/90 uppercase text-[10px] font-bold px-2 py-0.5">
          Activo •
        </Badge>
      );
    case "DRAFT":
      return (
        <Badge variant="secondary" className="bg-gray-100 text-gray-600 hover:bg-gray-200 uppercase text-[10px] font-bold px-2 py-0.5">
          En preparación
        </Badge>
      );
    case "PUBLISHED":
      return (
        <Badge variant="outline" className="text-blue-600 border-blue-400 uppercase text-[10px] font-bold px-2 py-0.5">
          Publicado
        </Badge>
      );
    case "REGISTERING":
      return (
        <Badge className="bg-blue-500 hover:bg-blue-600 text-white uppercase text-[10px] font-bold px-2 py-0.5">
          Inscripciones
        </Badge>
      );
    case "MODIFYING":
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white uppercase text-[10px] font-bold px-2 py-0.5">
          Modificación
        </Badge>
      );
    case "VOTING":
      return (
        <Badge className="bg-purple-600 hover:bg-purple-700 text-white uppercase text-[10px] font-bold px-2 py-0.5">
          Votación •
        </Badge>
      );
    case "AWARDING":
      return (
        <Badge className="bg-amber-500 hover:bg-amber-600 text-white uppercase text-[10px] font-bold px-2 py-0.5">
          Premiación
        </Badge>
      );
    case "CLOSED":
      return (
        <Badge variant="outline" className="text-muted-foreground border-muted-foreground uppercase text-[10px] font-bold px-2 py-0.5">
          Cerrado
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="uppercase text-[10px] font-bold px-2 py-0.5">
          {status}
        </Badge>
      );
  }
};



export default function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [participantCounts, setParticipantCounts] = useState<Record<string, number>>({});
  const [projectCounts, setProjectCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    eventsApi
      .getAll()
      .then((res) => {
        setEvents(res.data);
        Promise.all(
          res.data.map((e) =>
            eventsApi.getParticipantCount(e.id).then((r) => [e.id, r.data] as const)
          )
        ).then((entries) => setParticipantCounts(Object.fromEntries(entries)));
        Promise.all(
          res.data.map((e) =>
            eventsApi.getProjectCount(e.id).then((r) => [e.id, r.data] as const)
          )
        ).then((entries) => setProjectCounts(Object.fromEntries(entries)));
      })
      .catch(() => setError("No se pudieron cargar los eventos."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="relative flex flex-col items-center min-h-[85vh] px-4 pt-16 pb-20 w-full bg-[#fcfcfc]">
      {/* Background Graphic Lines - Approximate CSS representation */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden flex justify-center z-[0] opacity-80">
        <div className="absolute top-20 left-10 w-64 h-64 border-[3px] border-primary/30 rounded-3xl transform rotate-45" />
        <div className="absolute top-40 right-20 w-96 h-96 border-[2px] border-primary/20 rounded-3xl transform rotate-[30deg]" />
        <div className="absolute bottom-20 left-1/4 w-72 h-72 border-[2px] border-primary/25 rounded-3xl transform rotate-12" />
      </div>

      {/* Hero Section */}
      <div className="space-y-6 max-w-4xl mx-auto flex flex-col items-center z-10 text-center mb-20 mt-4">
        <h1
          className="text-5xl md:text-7xl font-extrabold tracking-tight animate-fade-up leading-none"
          style={{ animationDelay: "100ms" }}
        >
          <span className="text-black uppercase text-3xl md:text-5xl font-bold tracking-tight block mb-2">BIENVENIDO A</span>
          <span className="text-primary text-7xl md:text-[8rem] font-black tracking-tighter block mt-2 drop-shadow-sm">
            Votify
          </span>
        </h1>

        <p
          className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto animate-fade-up leading-relaxed mt-6"
          style={{ animationDelay: "200ms" }}
        >
          Plataforma de votación para eventos y competencias. Explora y participa
          en las votaciones de forma rápida y sencilla.
        </p>

      </div>

      {/* Events Section */}
      <div id="eventos" className="w-full max-w-[90rem] mx-auto z-10 animate-fade-up px-4 md:px-8" style={{ animationDelay: "400ms" }}>
        <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center text-black">Eventos Disponibles</h2>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-12 text-destructive bg-destructive/10 rounded-xl border border-destructive/20 max-w-lg mx-auto">
            <p>{error}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Reintentar
            </Button>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border max-w-lg mx-auto">
            <p>No hay eventos disponibles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((evento) => (
              <Card
                key={evento.id}
                className="flex flex-col h-full hover:shadow-xl transition-all duration-300 cursor-pointer bg-white border-0 shadow-md rounded-2xl overflow-hidden group"
                onClick={() => navigate(`/eventos/${evento.id}`)}
              >


                <CardContent className="flex-1 text-left pt-5 pb-2 px-5">
                  <CardTitle className="text-lg font-bold leading-tight line-clamp-2 mb-3 text-gray-900">
                    {evento.name}
                  </CardTitle>
                  
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      <span>{formatDate(evento.startDate)} - {formatDate(evento.endDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{participantCounts[evento.id] ?? "—"} participantes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FolderOpen className="h-4 w-4" />
                      <span>Número de proyectos: {projectCounts[evento.id] ?? "—"}</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mt-auto pt-2">
                    <Badge className="bg-teal-500/10 text-teal-600 hover:bg-teal-500/20 border-0">
                      Upcoming
                    </Badge>
                    {getStatusBadge(evento.status)}
                  </div>
                </CardContent>

                <CardFooter className="bg-white px-5 pb-5 pt-0">
                  {evento.status === "ACTIVE" ? (
                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 rounded-xl">
                      IR A LA VOTACIÓN
                    </Button>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-2">
                      <Button variant="outline" className="flex-1 font-semibold text-gray-700 rounded-xl py-6 border-gray-200">
                        VER DETALLES
                      </Button>
                    </div>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
