import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default async function AdminDashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminDashboard user={user} />;
}
