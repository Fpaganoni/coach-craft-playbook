import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getAccess } from "@/lib/access";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login", search: { denied: undefined } });
    const access = await getAccess();
    if (!access) {
      await supabase.auth.signOut();
      throw redirect({ to: "/login", search: { denied: 1 } });
    }
    return { access };
  },
  component: () => <Outlet />,
});
