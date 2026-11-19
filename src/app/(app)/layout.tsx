import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { StandardAppLayout } from "@/components/shell/StandardAppLayout";
import { AchievementToast } from "@/components/dashboard/AchievementToast";
import { SocketProvider } from "@/components/providers/SocketProvider";
import { VoiceProvider } from "@/components/providers/VoiceProvider";
import { NotificationProvider } from "@/components/providers/NotificationProvider";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session.user as { role?: string })?.role;
  if (role === "COMPANY") {
    redirect("/company/dashboard");
  }

  return (
    <SocketProvider>
      <VoiceProvider>
        <NotificationProvider>
          <StandardAppLayout>
            {children}
            <AchievementToast />
          </StandardAppLayout>
        </NotificationProvider>
      </VoiceProvider>
    </SocketProvider>
  );
}
