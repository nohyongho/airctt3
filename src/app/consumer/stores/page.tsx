import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StoresPage } from "@/components/consumer/StoresPage";

export default async function ConsumerStoresPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <StoresPage />;
}
