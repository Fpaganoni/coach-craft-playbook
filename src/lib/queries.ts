import { supabase } from "@/integrations/supabase/client";
import type { Drill } from "@/lib/drills";

export const drillsQuery = {
  queryKey: ["drills"],
  queryFn: async (): Promise<Drill[]> => {
    const { data, error } = await supabase.from("drills").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
};
