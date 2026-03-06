import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminApprovalsPage } from "@/components/admin/AdminApprovalsPage";

export default async function ApprovalsPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminApprovalsPage />;
}
