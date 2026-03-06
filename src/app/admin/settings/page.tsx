import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminSettingsPage } from "@/components/admin/AdminSettingsPage";

export default async function AdminSettings() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminSettingsPage user={user} />;
}
