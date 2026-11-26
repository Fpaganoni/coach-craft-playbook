import { Badge } from "@/components/ui/badge";
import type { Drill } from "@/lib/drills";

export function DrillTags({ drill }: { drill: Pick<Drill, "category" | "age_group" | "objective"> }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge className="bg-primary text-primary-foreground">{drill.category}</Badge>
      <Badge variant="secondary">{drill.age_group}</Badge>
      <Badge variant="outline">{drill.objective}</Badge>
    </div>
  );
}
