import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminStoresPage } from "@/components/admin/AdminStoresPage";

export default async function AdminStores() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminStoresPage />;
}
