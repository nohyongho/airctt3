import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantStoresPage } from "@/components/merchant/MerchantStoresPage";

export default async function StoresPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MerchantStoresPage user={user} />;
}
