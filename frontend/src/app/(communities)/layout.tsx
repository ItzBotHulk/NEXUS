import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SocketProvider } from "@/components/providers/SocketProvider";
import { VoiceProvider } from "@/components/providers/VoiceProvider";
import { NotificationProvider } from "@/components/providers/NotificationProvider";

export default async function CommunitiesRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login?callbackUrl=/communities");
  }

  const role = (session.user as { role?: string })?.role;
  if (role === "COMPANY") {
    redirect("/company/dashboard");
  }

  return (
    <SocketProvider>
      <VoiceProvider>
        <NotificationProvider>
          <div className="flex h-screen w-screen overflow-hidden bg-[#0A0D12] text-[#EEF1F5] font-sans">
            {children}
          </div>
        </NotificationProvider>
      </VoiceProvider>
    </SocketProvider>
  );
}
