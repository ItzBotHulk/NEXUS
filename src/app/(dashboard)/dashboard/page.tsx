import { DashboardStatCards } from "@/components/dashboard/StatCards";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Top Banner Greeting */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Developer Workspace
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track your competitive rating, battle history, and daily coding stats.
          </p>
        </div>
      </div>

      {/* Main Stats & Widgets Grid */}
      <DashboardStatCards />
    </div>
  );
}
