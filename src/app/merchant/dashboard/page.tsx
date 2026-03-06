import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantDashboard } from "@/components/merchant/MerchantDashboard";

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MerchantDashboard user={user} />;
}
