import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { RecruiterAppLayout } from "@/components/shell/RecruiterAppLayout";

export default async function CompanyLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "";

  // /company/pricing is public view-only
  if (pathname === "/company/pricing") {
    return <>{children}</>;
  }

  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login?callbackUrl=/company/dashboard");
  }

  const role = (session.user as { role?: string })?.role;
  if (role !== "COMPANY") {
    redirect("/dashboard");
  }

  return <RecruiterAppLayout>{children}</RecruiterAppLayout>;
}
