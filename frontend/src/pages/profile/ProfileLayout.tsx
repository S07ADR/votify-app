import { NavLink, Outlet, useNavigate, Navigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, ArrowLeft } from "lucide-react";
import { clearAuth } from "@/features/auth/utils";
import { useState, useEffect } from "react";
import { usersApi } from "@/services/api";

const NAV_LINKS = [
  { to: "/profile/votes", label: "Mis Votos" },
  { to: "/profile/dashboard", label: "Dashboard" },
  { to: "/profile/config", label: "Configuración" },
];

export default function ProfileLayout() {
  const navigate = useNavigate();

  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  if (!isAuthenticated) return <Navigate to="/?auth=login" replace />;

  const [userName, setUserName] = useState(localStorage.getItem("auth_user_name") ?? "Usuario");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.userId) {
          usersApi.getById(payload.userId).then((res) => {
            if (res.data && res.data.name) {
              setUserName(res.data.name);
              localStorage.setItem("auth_user_name", res.data.name);
            }
          }).catch(() => {});
        }
      } catch (e) {}
    }
  }, []);

  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const handleLogout = () => {
    clearAuth();
    navigate("/");
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <Button
        variant="ghost"
        className="mb-6 p-0 h-auto hover:bg-transparent hover:text-primary transition-colors gap-2"
        onClick={() => navigate("/")}
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al inicio
      </Button>

      {/* Header */}
      <div
        className="flex items-center justify-between mb-8 animate-fade-up"
        style={{ animationDelay: "0ms" }}
      >
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src="" />
            <AvatarFallback className="bg-primary text-primary-foreground font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-0.5">Bienvenido de nuevo,</p>
            <h1 className="text-2xl font-black text-zinc-900 tracking-tight">{userName}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Button>
        </div>
      </div>

      {/* Top nav */}
      <nav
        className="flex border-b border-border/60 mb-8 animate-fade-up"
        style={{ animationDelay: "50ms" }}
      >
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              cn(
                "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
                isActive
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
              )
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Page content */}
      <div className="animate-fade-up" style={{ animationDelay: "100ms" }}>
        <Outlet />
      </div>
    </div>
  );
}
