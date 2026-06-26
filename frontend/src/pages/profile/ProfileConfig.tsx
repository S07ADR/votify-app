import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usersApi } from "@/services/api";
import { toast } from "sonner";

export default function ProfileConfig() {
  const [newUsername, setNewUsername] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const initials = newUsername.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  const [originalUsername, setOriginalUsername] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.userId) {
        usersApi.getById(payload.userId).then((res) => {
          setNewUsername(res.data.name ?? "");
          setNewEmail(res.data.email ?? "");
          setOriginalUsername(res.data.name ?? "");
          setOriginalEmail(res.data.email ?? "");
        }).catch(() => {});
      }
    } catch {}
  }, []);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    if (newPassword && newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    const payload: { name?: string; email?: string; currentPassword?: string; newPassword?: string } = {};

    if (newUsername && newUsername !== originalUsername) payload.name = newUsername;
    if (newEmail && newEmail !== originalEmail) payload.email = newEmail;
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }

    if (Object.keys(payload).length === 0) return;

    setSaving(true);
    try {
      const token = localStorage.getItem("auth_token");
      await usersApi.updateMe(payload);
      if (token) {
        const parsed = JSON.parse(atob(token.split(".")[1]));
        const res = await usersApi.getById(parsed.userId);
        setNewUsername(res.data.name ?? "");
        setNewEmail(res.data.email ?? "");
        setOriginalUsername(res.data.name ?? "");
        setOriginalEmail(res.data.email ?? "");
        localStorage.setItem("auth_user_name", res.data.name ?? "");
      }
      toast.success("Datos actualizados correctamente");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Error al actualizar los datos");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Profile card */}
      <Card className="border-border/50 overflow-hidden shadow-sm">
        <div className="h-24 bg-gradient-to-br from-primary/20 via-primary/8 to-transparent relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,oklch(0.76_0.155_72/0.15)_0%,transparent_70%)]" />
        </div>
        <CardContent className="pt-0 pb-6 px-6">
          <div className="-mt-10 mb-5">
            <Avatar className="h-20 w-20 ring-4 ring-background shadow-xl">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-0.5">{newUsername}</h2>
            <p className="text-sm text-muted-foreground">{newEmail}</p>
          </div>
        </CardContent>
      </Card>

      {/* Personal data form */}
      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>Datos personales</CardTitle>
            <CardDescription>Información asociada a tu cuenta.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Nombre de usuario</Label>
              <Input
                id="username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>

            <div className="border-t border-border/40 pt-4 space-y-4">
              <p className="text-sm font-medium">Cambiar contraseña</p>
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Contraseña actual</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nueva contraseña</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  minLength={8}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar nueva contraseña</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
