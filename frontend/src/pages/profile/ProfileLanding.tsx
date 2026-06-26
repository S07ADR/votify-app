import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { CheckCircle2, LayoutDashboard, Settings } from "lucide-react";

const SECTIONS = [
  {
    to: "/profile/votes",
    icon: CheckCircle2,
    title: "Mis Votos",
    description: "Historial de tus votos y sesiones de votación activas.",
  },
  {
    to: "/profile/dashboard",
    icon: LayoutDashboard,
    title: "Dashboard",
    description: "Estadísticas y gestión según tu rol en el evento.",
  },
  {
    to: "/profile/config",
    icon: Settings,
    title: "Configuración",
    description: "Actualiza tu información de perfil y preferencias.",
  },
];

export default function ProfileLanding() {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {SECTIONS.map((section, index) => (
        <Card
          key={section.to}
          className="cursor-pointer hover:shadow-md transition-all hover:border-primary/40 animate-fade-up"
          style={{ animationDelay: `${index * 80}ms` }}
          onClick={() => navigate(section.to)}
        >
          <CardHeader className="pb-3">
            <section.icon className="h-8 w-8 text-primary mb-2" />
            <p className="font-semibold text-base">{section.title}</p>
          </CardHeader>
          <CardContent>
            <CardDescription>{section.description}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
