import React, { useState } from "react";
import { Mail, Lock, User } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "@/services/api";
import { persistAuth } from "@/features/auth/utils";
import AuthLayout from "@/features/auth/components/AuthLayout";

const steps = [
  { num: "1", title: "Crea tu cuenta", text: "Regístrate gratis, sin tarjeta." },
  { num: "2", title: "Configura tu evento", text: "Define categorías, criterios y fechas." },
  { num: "3", title: "Comparte y vota", text: "Invita participantes y recoge resultados." },
];

const leftPanel = (
  <>
    <div className="space-y-4 pt-8">
      <h1 className="text-4xl xl:text-5xl font-bold leading-tight">Empieza en <br /> minutos.</h1>
      <p className="text-lg text-zinc-400 max-w-md">
        Crea tu cuenta gratuita y comienza a organizar tus propios eventos de votación hoy mismo.
      </p>
    </div>
    <div className="space-y-6 mt-12 pb-4 xl:pb-8">
      {steps.map((item) => (
        <div key={item.num} className="flex items-start gap-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-sm font-semibold text-orange-500">
            {item.num}
          </div>
          <div>
            <h3 className="font-medium text-white">{item.title}</h3>
            <p className="text-sm text-zinc-400">{item.text}</p>
          </div>
        </div>
      ))}
    </div>
  </>
);

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const nombreValid = nombre.trim().length > 0;
  const emailValid = isValidEmail(email);
  const passwordValid = password.length >= 8;
  const confirmValid = confirmPassword.length > 0 && confirmPassword === password;
  const formValid = nombreValid && emailValid && passwordValid && confirmValid && termsAccepted;

  const inputClass = (valid: boolean, dirty: boolean) =>
    `w-full rounded-lg border ${dirty && !valid ? "border-red-400 focus:border-red-500 focus:ring-red-500" : "border-zinc-200 focus:border-orange-500 focus:ring-orange-500"} bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors`;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) { setError("Las contraseñas no coinciden"); return; }
    setLoading(true);
    try {
      const fullName = `${nombre} ${apellido}`.trim();
      const { data } = await authApi.register(fullName, email, password);
      persistAuth(data.token, fullName || email.split("@")[0]);
      navigate(searchParams.get("returnTo") ?? "/profile");
    } catch (err: any) {
      setError(err.message || "Error al registrar. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout leftPanel={leftPanel}>
      <div className="space-y-2 mt-10">
        <h2 className="text-3xl font-bold text-zinc-900">Crear cuenta</h2>
        <p className="text-zinc-500 text-sm">Completa el formulario para registrarte</p>
      </div>

      <form className="space-y-5" onSubmit={handleRegister}>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="space-y-1.5 flex-1">
            <label className="text-sm font-medium text-zinc-700">Nombre</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className={inputClass(nombreValid, nombre.length > 0)}
                placeholder="Juan"
              />
            </div>
            {nombre.length > 0 && !nombreValid && (
              <p className="text-xs text-red-500">El nombre es obligatorio.</p>
            )}
          </div>
          <div className="space-y-1.5 flex-1">
            <label className="text-sm font-medium text-zinc-700">Apellido</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input type="text" value={apellido} onChange={(e) => setApellido(e.target.value)} className={inputClass(true, false)} placeholder="García" />
            </div>
          </div>
        </div>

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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass(passwordValid, password.length > 0)}
              placeholder="Mínimo 8 caracteres"
            />
          </div>
          {password.length > 0 && !passwordValid && (
            <p className="text-xs text-red-500">La contraseña debe tener al menos 8 caracteres.</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-zinc-700">Confirmar contraseña</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass(confirmValid, confirmPassword.length > 0)}
              placeholder="Repite tu contraseña"
            />
          </div>
          {confirmPassword.length > 0 && !confirmValid && (
            <p className="text-xs text-red-500">
              {confirmPassword.length === 0 ? "Confirma tu contraseña." : "Las contraseñas no coinciden."}
            </p>
          )}
        </div>

        <div className="flex items-start gap-2 pt-2">
          <input id="terms" type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-orange-500 focus:ring-orange-500" />
          <label htmlFor="terms" className="text-sm text-zinc-600 leading-tight bg-zinc-50 p-2 rounded-lg border border-zinc-200 w-full">
            Acepto los <span className="font-semibold text-zinc-900">Términos de servicio</span> y la <span className="font-semibold text-zinc-900">Política de privacidad</span> de Votify
          </label>
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading || !formValid}
          className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Creando cuenta..." : "Crear cuenta"}
        </button>

        <p className="text-center text-sm text-zinc-500 pt-2">
          ¿Ya tienes cuenta?{" "}
          <Link to="?auth=login" className="font-semibold text-zinc-900 hover:text-orange-500 transition-colors">Inicia sesión</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
