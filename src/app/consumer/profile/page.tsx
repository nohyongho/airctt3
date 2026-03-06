import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProfilePage } from "@/components/consumer/ProfilePage";

export default async function ConsumerProfilePage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <ProfilePage user={user} />;
}
