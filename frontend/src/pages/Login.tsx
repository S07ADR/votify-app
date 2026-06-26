import React, { useState } from "react";
import { Mail, Lock, BarChart3, Trophy, CheckSquare } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "@/services/api";
import { persistAuth, decodeJwtEmail } from "@/features/auth/utils";
import AuthLayout from "@/features/auth/components/AuthLayout";

const leftPanel = (
  <>
    <div className="space-y-4">
      <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
        Gestiona eventos, <br /> vota proyectos.
      </h1>
      <p className="text-lg text-zinc-400 max-w-md">
        La plataforma todo-en-uno para organizar eventos de votación y descubrir los mejores proyectos.
      </p>
    </div>
    <div className="space-y-4 mt-12 pb-4 xl:pb-8">
      {[
        { icon: <CheckSquare className="h-5 w-5 text-emerald-500" />, label: "Votaciones en tiempo real" },
        { icon: <Trophy className="h-5 w-5 text-orange-500" />, label: "Rankings automáticos" },
        { icon: <BarChart3 className="h-5 w-5 text-blue-500" />, label: "Analíticas detalladas" },
      ].map(({ icon, label }) => (
        <div key={label} className="flex items-center gap-4 rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 hover:border-zinc-700 hover:bg-zinc-800/50 transition-colors">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800">{icon}</div>
          <span className="font-medium text-zinc-300">{label}</span>
        </div>
      ))}
    </div>
  </>
);

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const emailValid = isValidEmail(email);
  const passwordValid = password.length > 0;
  const formValid = emailValid && passwordValid;

  const inputClass = (valid: boolean, dirty: boolean) =>
    `w-full rounded-lg border ${dirty && !valid ? "border-red-400 focus:border-red-500 focus:ring-red-500" : "border-zinc-200 focus:border-orange-500 focus:ring-orange-500"} bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors`;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await authApi.login(email, password);
      persistAuth(data.token, (decodeJwtEmail(data.token) ?? email).split("@")[0]);
      navigate(searchParams.get("returnTo") ?? "/profile");
    } catch (err: any) {
      setError(err.message || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout leftPanel={leftPanel}>
      <div className="space-y-2 mt-16">
        <h2 className="text-3xl font-bold text-zinc-900">Bienvenido de vuelta</h2>
        <p className="text-zinc-500 text-sm">Ingresa tus credenciales para continuar</p>
      </div>

      <form className="space-y-5" onSubmit={handleLogin}>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700">Correo electrónico</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass(emailValid, email.length > 0)}
              placeholder="tu@email.com"
            />
          </div>
          {email.length > 0 && !emailValid && (
            <p className="text-xs text-red-500">Ingresa un correo electrónico válido.</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700">Contraseña</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass(passwordValid, password.length > 0)}
              placeholder="••••••••"
            />
          </div>
          {password.length > 0 && !passwordValid && (
            <p className="text-xs text-red-500">La contraseña no puede estar vacía.</p>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <input id="remember" type="checkbox" className="h-4 w-4 rounded border-zinc-300 text-orange-500 focus:ring-orange-500" />
            <label htmlFor="remember" className="text-sm text-zinc-600">Recordarme</label>
          </div>
          <a href="#" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">¿Olvidaste tu contraseña?</a>
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading || !formValid}
          className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Iniciando sesión..." : "Iniciar sesión"}
        </button>

        <p className="text-center text-sm text-zinc-500 pt-2">
          ¿No tienes cuenta?{" "}
          <Link to="?auth=register" className="font-semibold text-zinc-900 hover:text-orange-500 transition-colors">Regístrate aquí</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
