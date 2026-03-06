import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CouponsPage } from "@/components/consumer/CouponsPage";

export default async function ConsumerCouponsPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <CouponsPage user={user} />;
}
