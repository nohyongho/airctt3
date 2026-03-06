import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { WalletPage } from "@/components/consumer/WalletPage";

export default async function Wallet() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <WalletPage user={user} />;
}
