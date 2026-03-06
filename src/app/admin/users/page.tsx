import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminUsersPage } from "@/components/admin/AdminUsersPage";

export default async function AdminUsers() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminUsersPage />;
}
