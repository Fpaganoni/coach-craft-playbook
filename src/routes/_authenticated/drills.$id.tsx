import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { DrillTags } from "@/components/DrillTags";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { embedUrl, type Drill } from "@/lib/drills";

export const Route = createFileRoute("/_authenticated/drills/$id")({
  head: () => ({
    meta: [
      { title: "Ejercicio — Pizarra" },
      { name: "description", content: "Video, instrucciones y puntos clave del ejercicio." },
      { property: "og:title", content: "Ejercicio — Pizarra" },
      { property: "og:description", content: "Video, instrucciones y puntos clave del ejercicio." },
    ],
  }),
  component: DrillPage,
});

function DrillPage() {
  const { id } = Route.useParams();
  const { access } = Route.useRouteContext();
  const { data: drill, isLoading } = useQuery({
    queryKey: ["drill", id],
    queryFn: async (): Promise<Drill | null> => {
      const { data, error } = await supabase.from("drills").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const src = drill ? embedUrl(drill.video_url) : null;
  const points = (drill?.coaching_points ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader access={access} />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          <ArrowLeft className="h-4 w-4" /> Volver a la biblioteca
        </Link>
        {isLoading && <Skeleton className="mt-4 aspect-video w-full rounded-xl" />}
        {!isLoading && !drill && <p className="mt-8 text-muted-foreground">Ejercicio no encontrado.</p>}
        {drill && (
          <>
            <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-pitch">
              {src ? (
                <iframe src={src} title={drill.title} className="h-full w-full" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
              ) : (
                <div className="grid h-full place-items-center text-pitch-foreground/70">Sin video</div>
              )}
            </div>
            <div className="mt-5"><DrillTags drill={drill} /></div>
            <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-tight">{drill.title}</h1>
            <section className="mt-5">
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-muted-foreground">Explicación</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed">{drill.description}</p>
            </section>
            {points.length > 0 && (
              <section className="mt-6 rounded-xl border border-border bg-card p-5">
                <h2 className="font-display text-lg font-bold uppercase tracking-wide">Puntos clave</h2>
                <ul className="mt-3 space-y-2">
                  {points.map((p) => (
                    <li key={p} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" /> {p}</li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
