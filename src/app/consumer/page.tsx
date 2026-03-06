import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ConsumerHome } from "@/components/consumer/ConsumerHome";

export default async function ConsumerPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <ConsumerHome user={user} />;
}
