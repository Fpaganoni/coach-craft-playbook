import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, Mail, ShieldAlert, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { DENIED_MESSAGE, getAccess } from "@/lib/access";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { denied?: number | undefined } =>
    s["denied"] ? { denied: 1 } : {},
  head: () => ({
    meta: [
      { title: "Ingresar — Pizarra" },
      { name: "description", content: "Acceso exclusivo para entrenadores invitados." },
      { property: "og:title", content: "Ingresar — Pizarra" },
      { property: "og:description", content: "Acceso exclusivo para entrenadores invitados." },
    ],
  }),
  component: LoginPage,
});

function GoogleG() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
  );
}

function LoginPage() {
  const { denied } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(denied ? DENIED_MESSAGE : null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return;
      if (await getAccess()) navigate({ to: "/dashboard" });
      else {
        await supabase.auth.signOut();
        setError(DENIED_MESSAGE);
      }
    };
    check();
    const { data: sub } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN") check();
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const clean = email.trim().toLowerCase();
    if (!clean) return;
    setBusy(true);
    const { data: ok, error: rpcErr } = await supabase.rpc("check_email_allowed", { _email: clean });
    if (rpcErr || !ok) {
      setBusy(false);
      setError(rpcErr ? "No pudimos verificar tu email. Intenta de nuevo." : DENIED_MESSAGE);
      return;
    }
    const { error: otpErr } = await supabase.auth.signInWithOtp({
      email: clean,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    setBusy(false);
    if (otpErr) setError(otpErr.message);
    else setSent(true);
  }

  async function google() {
    setError(null);
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (oauthErr) setError("No se pudo iniciar sesión con Google.");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-pitch p-12 text-pitch-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 120px)" }} />
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-current opacity-20" />
        <div className="relative flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-accent-foreground"><Trophy className="h-5 w-5" /></span>
          <span className="font-display text-2xl font-bold uppercase tracking-wide">Pizarra</span>
        </div>
        <div className="relative">
          <h1 className="font-display text-6xl font-bold uppercase leading-none">La metodología<br /><span className="text-accent">del club</span>, en tu bolsillo.</h1>
          <p className="mt-4 max-w-md opacity-80">Ejercicios, tácticas y videos del cuerpo técnico, listos para consultar en la cancha.</p>
        </div>
        <p className="relative text-sm opacity-60">Acceso solo por invitación.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground"><Trophy className="h-5 w-5" /></span>
            <span className="font-display text-2xl font-bold uppercase">Pizarra</span>
          </div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <Lock className="h-3 w-3" /> Acceso privado
          </div>
          <h2 className="font-display text-4xl font-bold uppercase">Ingresar</h2>
          <p className="mt-1 text-sm text-muted-foreground">Te enviaremos un enlace mágico a tu email.</p>

          {error && (
            <div role="alert" className="mt-5 flex gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {sent ? (
            <div className="mt-6 rounded-lg border border-border bg-card p-5 text-sm">
              <Mail className="mb-2 h-6 w-6 text-primary" />
              <p className="font-semibold">Revisa tu bandeja de entrada</p>
              <p className="mt-1 text-muted-foreground">Enviamos un enlace de acceso a <b>{email}</b>.</p>
              <Button variant="link" className="mt-2 px-0" onClick={() => setSent(false)}>Usar otro email</Button>
            </div>
          ) : (
            <form onSubmit={sendLink} className="mt-6 space-y-3">
              <Input type="email" required placeholder="tu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" aria-label="Email" />
              <Button type="submit" disabled={busy} className="h-12 w-full font-semibold">
                <Mail className="h-4 w-4" /> {busy ? "Verificando…" : "Enviar enlace mágico"}
              </Button>
            </form>
          )}

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> o <div className="h-px flex-1 bg-border" />
          </div>
          <button
            type="button"
            onClick={google}
            className="flex h-12 w-full items-center justify-center gap-[10px] rounded-md border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F]"
          >
            <GoogleG /> Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}
