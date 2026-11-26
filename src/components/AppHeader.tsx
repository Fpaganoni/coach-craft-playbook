import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Shield, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Access } from "@/lib/access";

export function AppHeader({ access }: { access: Access }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", search: { denied: undefined }, replace: true });
  }
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-pitch text-pitch-foreground">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-foreground">
            <Trophy className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold uppercase tracking-wide">Pizarra</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden text-right text-sm leading-tight sm:block">
            <div className="font-semibold">{access.name}</div>
            <div className="opacity-70">{access.email}</div>
          </div>
          {access.role === "admin" && (
            <Button asChild size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/admin">
                <Shield className="h-4 w-4" /> <span className="hidden sm:inline">Admin</span>
              </Link>
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={logout} className="hover:bg-pitch-foreground/10 hover:text-pitch-foreground">
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Salir</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
