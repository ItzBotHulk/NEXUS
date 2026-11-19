"use client";

import { useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function CommunityRedirectPage({
  params,
}: {
  params: Promise<{ communityId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  useEffect(() => {
    async function resolveChannel() {
      try {
        const commId = resolvedParams.communityId;
        const res = await fetch(`/api/communities/${commId}`);
        if (res.ok) {
          const detail = await res.json();
          const firstText = detail.channels?.find((ch: any) => ch.type === "TEXT") || detail.channels?.[0];
          if (firstText) {
            router.replace(`/communities/${commId}/${firstText.id}`);
            return;
          }
        }
        router.replace("/communities");
      } catch (err) {
        console.error("Failed to redirect to channel:", err);
        router.replace("/communities");
      }
    }

    resolveChannel();
  }, [resolvedParams.communityId, router]);

  return (
    <div className="flex-1 bg-[#0A0D14] flex flex-col items-center justify-center min-h-screen text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin text-cyan-400 mb-2" />
      <span className="text-xs font-mono">Loading community...</span>
    </div>
  );
}
