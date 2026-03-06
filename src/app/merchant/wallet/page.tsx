import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantWalletPage } from "@/components/merchant/MerchantWalletPage";

export default async function MerchantWallet() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MerchantWalletPage />;
}
