import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantAIAnalysis } from "@/components/merchant/MerchantAIAnalysis";

export default async function MerchantAIAnalysisPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return <MerchantAIAnalysis />;
}
