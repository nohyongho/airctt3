import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantCouponsPage } from "@/components/merchant/MerchantCouponsPage";

export default async function CouponsPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MerchantCouponsPage user={user} />;
}
