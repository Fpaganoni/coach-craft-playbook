import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { AGE_GROUPS, CATEGORIES, OBJECTIVES, type Drill } from "@/lib/drills";
import { drillsQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ context }) => {
    if (context.access.role !== "admin") throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Panel de administración — Pizarra" },
      { name: "description", content: "Gestiona ejercicios y entrenadores habilitados." },
      { property: "og:title", content: "Panel de administración — Pizarra" },
      { property: "og:description", content: "Gestiona ejercicios y entrenadores habilitados." },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { access } = Route.useRouteContext();
  return (
    <div className="min-h-screen bg-background">
      <AppHeader access={access} />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="font-display text-4xl font-bold uppercase">Administración</h1>
        <Tabs defaultValue="drills" className="mt-4">
          <TabsList>
            <TabsTrigger value="drills">Ejercicios</TabsTrigger>
            <TabsTrigger value="coaches">Entrenadores</TabsTrigger>
          </TabsList>
          <TabsContent value="drills"><DrillsAdmin /></TabsContent>
          <TabsContent value="coaches"><CoachesAdmin selfEmail={access.email} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

type DrillForm = Omit<Drill, "id" | "created_at">;
const empty: DrillForm = { title: "", description: "", coaching_points: "", video_url: "", category: CATEGORIES[0]!, age_group: AGE_GROUPS[0]!, objective: OBJECTIVES[0]! };

function Pick({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

function DrillsAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery(drillsQuery);
  const [form, setForm] = useState<DrillForm>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const set = (k: keyof DrillForm) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: async () => {
      const { error } = editing
        ? await supabase.from("drills").update({ ...form, updated_at: new Date().toISOString() }).eq("id", editing)
        : await supabase.from("drills").insert(form);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(editing ? "Ejercicio actualizado" : "Ejercicio creado");
      setForm(empty); setEditing(null);
      qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("drills").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Ejercicio eliminado"); qc.invalidateQueries(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <form
        onSubmit={(e) => { e.preventDefault(); save.mutate(); }}
        className="space-y-3 rounded-xl border border-border bg-card p-5"
      >
        <h2 className="font-display text-xl font-bold uppercase">{editing ? "Editar ejercicio" : "Nuevo ejercicio"}</h2>
        <div className="space-y-1.5"><Label>Título</Label><Input required value={form.title} onChange={(e) => set("title")(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Descripción / instrucciones</Label><Textarea rows={4} value={form.description} onChange={(e) => set("description")(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Puntos clave (uno por línea)</Label><Textarea rows={3} value={form.coaching_points} onChange={(e) => set("coaching_points")(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>URL del video (YouTube / Vimeo)</Label><Input type="url" placeholder="https://youtu.be/…" value={form.video_url} onChange={(e) => set("video_url")(e.target.value)} /></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Pick label="Categoría" value={form.category} options={CATEGORIES} onChange={set("category")} />
          <Pick label="Edad" value={form.age_group} options={AGE_GROUPS} onChange={set("age_group")} />
          <Pick label="Objetivo" value={form.objective} options={Array.from(new Set([...OBJECTIVES, form.objective]))} onChange={set("objective")} />
        </div>
        <div className="flex gap-2 pt-1">
          <Button type="submit" disabled={save.isPending}><Plus className="h-4 w-4" />{editing ? "Guardar cambios" : "Crear ejercicio"}</Button>
          {editing && <Button type="button" variant="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancelar</Button>}
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-3 font-display text-xl font-bold uppercase">Ejercicios ({data?.length ?? 0})</div>
        <ul className="divide-y divide-border">
          {data?.map((d) => (
            <li key={d.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{d.title}</div>
                <div className="text-xs text-muted-foreground">{d.category} · {d.age_group} · {d.objective}</div>
              </div>
              <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => { setEditing(d.id); setForm({ title: d.title, description: d.description, coaching_points: d.coaching_points, video_url: d.video_url, category: d.category, age_group: d.age_group, objective: d.objective }); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" aria-label="Eliminar" className="text-destructive" onClick={() => { if (confirm(`¿Eliminar "${d.title}"?`)) del.mutate(d.id); }}><Trash2 className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CoachesAdmin({ selfEmail }: { selfEmail: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["allowed_users"],
    queryFn: async () => {
      const { data, error } = await supabase.from("allowed_users").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("coach");

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("allowed_users").insert({ email: email.trim().toLowerCase(), name: name.trim(), role });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Entrenador habilitado"); setEmail(""); setName(""); setRole("coach"); qc.invalidateQueries({ queryKey: ["allowed_users"] }); },
    onError: (e: Error) => toast.error(e.message.includes("duplicate") ? "Ese email ya está habilitado" : e.message),
  });
  const revoke = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("allowed_users").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Acceso revocado"); qc.invalidateQueries({ queryKey: ["allowed_users"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h2 className="font-display text-xl font-bold uppercase">Habilitar entrenador</h2>
        <div className="space-y-1.5"><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Nombre</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <Pick label="Rol" value={role} options={["coach", "admin"]} onChange={setRole} />
        <Button type="submit" disabled={add.isPending}><UserPlus className="h-4 w-4" /> Habilitar</Button>
      </form>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-3 font-display text-xl font-bold uppercase">Con acceso ({data?.length ?? 0})</div>
        <ul className="divide-y divide-border">
          {data?.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{u.name || u.email}</div>
                <div className="truncate text-xs text-muted-foreground">{u.email}</div>
              </div>
              <Badge variant={u.role === "admin" ? "default" : "secondary"}>{u.role}</Badge>
              <Button size="sm" variant="ghost" className="text-destructive" disabled={u.email.toLowerCase() === selfEmail} onClick={() => { if (confirm(`¿Revocar acceso a ${u.email}?`)) revoke.mutate(u.id); }}>
                <Trash2 className="h-4 w-4" /> Revocar
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
