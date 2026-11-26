import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { PlayCircle, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AppHeader } from "@/components/AppHeader";
import { DrillTags } from "@/components/DrillTags";
import { AGE_GROUPS, CATEGORIES, OBJECTIVES, thumbnailUrl } from "@/lib/drills";
import { drillsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Biblioteca de ejercicios — Pizarra" },
      { name: "description", content: "Busca y filtra ejercicios por categoría, edad y objetivo." },
      { property: "og:title", content: "Biblioteca de ejercicios — Pizarra" },
      { property: "og:description", content: "Busca y filtra ejercicios por categoría, edad y objetivo." },
    ],
  }),
  component: Dashboard,
});

function Pills({ label, options, value, onChange }: { label: string; options: string[]; value: string | null; onChange: (v: string | null) => void }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(value === o ? null : o)}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
            value === o ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Dashboard() {
  const { access } = Route.useRouteContext();
  const { data, isLoading } = useQuery(drillsQuery);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [age, setAge] = useState<string | null>(null);
  const [obj, setObj] = useState<string | null>(null);

  const allObjectives = useMemo(
    () => Array.from(new Set([...OBJECTIVES, ...(data ?? []).map((d) => d.objective)])),
    [data],
  );
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter(
      (d) =>
        (!s || d.title.toLowerCase().includes(s) || d.description.toLowerCase().includes(s)) &&
        (!cat || d.category === cat) &&
        (!age || d.age_group === age) &&
        (!obj || d.objective === obj),
    );
  }, [data, q, cat, age, obj]);
  const anyFilter = q || cat || age || obj;

  return (
    <div className="min-h-screen bg-background">
      <AppHeader access={access} />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="font-display text-4xl font-bold uppercase">Biblioteca</h1>
        <p className="text-muted-foreground">Ejercicios y videos del cuerpo técnico.</p>

        <div className="mt-5 space-y-3 rounded-xl border border-border bg-card p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por título o descripción…" className="h-11 pl-9" />
          </div>
          <Pills label="Categoría" options={CATEGORIES} value={cat} onChange={setCat} />
          <Pills label="Edad" options={AGE_GROUPS} value={age} onChange={setAge} />
          <Pills label="Objetivo" options={allObjectives} value={obj} onChange={setObj} />
          {anyFilter && (
            <button onClick={() => { setQ(""); setCat(null); setAge(null); setObj(null); }} className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              <X className="h-3.5 w-3.5" /> Limpiar filtros
            </button>
          )}
        </div>

        <p className="mt-5 text-sm text-muted-foreground">{filtered.length} ejercicios</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          {filtered.map((d) => {
            const thumb = thumbnailUrl(d.video_url);
            return (
              <Link key={d.id} to="/drills/$id" params={{ id: d.id }} className="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg">
                <div className="relative aspect-video bg-pitch">
                  {thumb && <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition-transform group-hover:scale-105" />}
                  <PlayCircle className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 text-pitch-foreground drop-shadow-lg" />
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="font-display text-xl font-bold leading-tight">{d.title}</h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{d.description}</p>
                  <DrillTags drill={d} />
                </div>
              </Link>
            );
          })}
        </div>
        {!isLoading && filtered.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No hay ejercicios con esos filtros.</div>
        )}
      </main>
    </div>
  );
}
