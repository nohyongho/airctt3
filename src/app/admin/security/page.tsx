import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminSecurityPage } from "@/components/admin/AdminSecurityPage";

export default async function AdminSecurity() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminSecurityPage />;
}
