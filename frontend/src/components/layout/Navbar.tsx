import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, LayoutDashboard, Vote, Settings, LogOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { eventsApi, type Event } from "@/services/api";
import { clearAuth } from "@/features/auth/utils";
import CreateEventButton from "@/components/CreateEventButton";
import NotificationsPanel from "@/components/layout/NotificationsPanel";

export default function Navbar() {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const userName = localStorage.getItem("auth_user_name") ?? "";
  const initials =
    userName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";
  const [, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [allEvents, setAllEvents] = useState<Event[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    eventsApi.getAll().then((res) => setAllEvents(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const results = query.trim()
    ? allEvents.filter((e) =>
        e.name.toLowerCase().includes(query.toLowerCase()) ||
        e.description?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  const openAuth = (type: "login" | "register") =>
    setSearchParams({ auth: type });

  const handleSelect = (id: string) => {
    setQuery("");
    setOpen(false);
    navigate(`/eventos/${id}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto px-6 h-14 flex items-center relative">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 z-10">
          <img src="/votify-logo.png" alt="Votify" className="h-7 w-auto" />
          <span className="font-bold text-lg tracking-tight">Votify</span>
        </Link>

        {/* Search — truly centered relative to full navbar width */}
        <div ref={containerRef} className="absolute inset-x-0 flex justify-center pointer-events-none px-6">
          <div className="relative w-full max-w-lg pointer-events-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              placeholder="Buscar eventos..."
              className="pl-9 h-10 bg-gray-50 border-transparent rounded-full hover:bg-gray-100 focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-primary transition-colors shadow-sm"
            />
            {open && results.length > 0 && (
              <div className="absolute top-full mt-1 w-full bg-popover border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                {results.map((event) => (
                  <button
                    key={event.id}
                    onMouseDown={() => handleSelect(event.id)}
                    className="w-full text-left px-3 py-2.5 hover:bg-muted transition-colors flex flex-col gap-0.5"
                  >
                    <span className="text-sm font-medium truncate">{event.name}</span>
                    {event.description && (
                      <span className="text-xs text-muted-foreground truncate">
                        {event.description}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0 ml-auto z-10">

          {isAuthenticated && <CreateEventButton size="sm" />}

          {isAuthenticated && <NotificationsPanel />}

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="h-9 w-9 cursor-pointer border-2 border-transparent hover:border-primary transition-all shadow-sm">
                  <AvatarImage src="" />
                  <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-xs text-muted-foreground">Conectado como</p>
                  <p className="text-sm font-medium truncate">{userName}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile/dashboard")}>
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/profile/votes")}>
                  <Vote className="h-4 w-4 mr-2" />
                  Mis Votos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/profile/config")}>
                  <Settings className="h-4 w-4 mr-2" />
                  Configuración
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => { clearAuth(); navigate("/"); }}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => openAuth("login")}>
                Iniciar sesión
              </Button>
              <Button size="sm" onClick={() => openAuth("register")}>
                Registrarse
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
