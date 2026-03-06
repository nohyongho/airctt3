import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MarketPage } from "@/components/consumer/MarketPage";

export default async function Market() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MarketPage />;
}
