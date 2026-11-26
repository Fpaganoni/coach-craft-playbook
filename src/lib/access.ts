import { supabase } from "@/integrations/supabase/client";

export const DENIED_MESSAGE =
  "Acceso restringido. Tu email no está habilitado. Contacta al administrador.";

export type Access = { email: string; name: string; role: "admin" | "coach" };

export async function getAccess(): Promise<Access | null> {
  const { data: u } = await supabase.auth.getUser();
  const email = u.user?.email?.toLowerCase();
  if (!email) return null;
  const { data } = await supabase
    .from("allowed_users")
    .select("email,name,role")
    .ilike("email", email)
    .maybeSingle();
  if (!data) return null;
  return { email, name: data.name || email, role: data.role === "admin" ? "admin" : "coach" };
}
