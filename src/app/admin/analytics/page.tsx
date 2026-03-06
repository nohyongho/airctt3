import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminAnalyticsPage } from "@/components/admin/AdminAnalyticsPage";

export default async function AdminAnalytics() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <AdminAnalyticsPage />;
}
