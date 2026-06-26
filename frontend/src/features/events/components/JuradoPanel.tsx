import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Search, UserPlus, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { jurorsApi, usersApi, type User } from "@/services/api";

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default function JuradoPanel({ eventId }: { eventId: string }) {
  const [jurors, setJurors] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loadingJurors, setLoadingJurors] = useState(true);
  const [query, setQuery] = useState("");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchJurors = async () => {
    setLoadingJurors(true);
    try {
      const res = await jurorsApi.getByEvent(eventId);
      setJurors(res.data);
    } catch (err: any) {
      toast.error(`No es posible cargar los jurados: ${err.message}`);
    } finally {
      setLoadingJurors(false);
    }
  };

  useEffect(() => {
    fetchJurors();
    usersApi.getAll().then((res) => setAllUsers(res.data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const jurorIds = new Set(jurors.map((j) => j.id));
  const searchResults = query.trim()
    ? allUsers.filter(
        (u) =>
          !jurorIds.has(u.id) &&
          (u.name.toLowerCase().includes(query.toLowerCase()) ||
            u.email.toLowerCase().includes(query.toLowerCase())),
      )
    : [];

  const handleAdd = async (user: User) => {
    setAddingId(user.id);
    try {
      await jurorsApi.add(user.id, eventId);
      toast.success(`${user.name} añadido como jurado.`);
      setQuery("");
      await fetchJurors();
    } catch (err: any) {
      toast.error(`No es posible añadir al jurado: ${err.message}`);
    } finally {
      setAddingId(null);
    }
  };

  const handleRemove = async (user: User) => {
    setRemovingId(user.id);
    try {
      await jurorsApi.remove(user.id, eventId);
      toast.success(`${user.name} eliminado del jurado.`);
      await fetchJurors();
    } catch (err: any) {
      toast.error(`No es posible eliminar al jurado: ${err.message}`);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="space-y-2">
        <p className="text-sm font-medium">Añadir jurado</p>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por nombre o email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {query.trim() && searchResults.length > 0 && (
          <div className="border rounded-lg divide-y bg-background shadow-sm">
            {searchResults.map((user) => (
              <div key={user.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarImage src={user.avatarUrl} />
                  <AvatarFallback className="text-xs">{initials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 shrink-0"
                  disabled={addingId === user.id}
                  onClick={() => handleAdd(user)}
                >
                  {addingId === user.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="h-3.5 w-3.5" />
                  )}
                  Añadir
                </Button>
              </div>
            ))}
          </div>
        )}

        {query.trim() && searchResults.length === 0 && (
          <p className="text-xs text-muted-foreground px-1">No se encontraron usuarios.</p>
        )}
      </div>

      {/* Juror list */}
      <div className="space-y-2">
        <p className="text-sm font-medium">
          Jurados del evento{" "}
          {!loadingJurors && (
            <span className="text-muted-foreground font-normal">({jurors.length})</span>
          )}
        </p>

        {loadingJurors ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground text-sm gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Cargando jurados…
          </div>
        ) : jurors.length === 0 ? (
          <div className="border rounded-lg py-10 text-center text-muted-foreground text-sm">
            No hay jurados asignados a este evento.
          </div>
        ) : (
          <div className="border rounded-lg divide-y">
            {jurors.map((user) => (
              <div key={user.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={user.avatarUrl} />
                  <AvatarFallback>{initials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  disabled={removingId === user.id}
                  onClick={() => handleRemove(user)}
                >
                  {removingId === user.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
