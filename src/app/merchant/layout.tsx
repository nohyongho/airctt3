import { getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { MerchantSidebar } from "@/components/merchant/MerchantSidebar";

export default async function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen flex bg-background">
      <MerchantSidebar />
      <main className="flex-1 p-6 ml-16 lg:ml-64">{children}</main>
    </div>
  );
}
