import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantSettingsPage } from "@/components/merchant/MerchantSettingsPage";

export default async function MerchantSettings() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MerchantSettingsPage user={user} />;
}
