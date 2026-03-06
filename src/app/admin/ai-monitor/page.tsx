import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminAIMonitorPage } from "@/components/admin/AdminAIMonitorPage";

export default async function AdminAIMonitor() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminAIMonitorPage />;
}
