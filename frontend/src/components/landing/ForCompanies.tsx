import Link from "next/link";
import { Building2, ShieldCheck, Filter, Users, ArrowRight, DollarSign } from "lucide-react";

export function ForCompanies() {
  const pillars = [
    {
      title: "Hiring Challenges",
      description: "Design custom timed assessment contests mapped to your specific backend, frontend, or algorithms stack with private test cases.",
      icon: Building2,
    },
    {
      title: "Rating Gate",
      description: "Set minimum required Elo scores to filter applications automatically, eliminating resume spam and ensuring baseline engineering skill.",
      icon: Filter,
    },
    {
      title: "Candidate Pipeline",
      description: "Review test results, code timelines, memory footprints, and execution durations directly in a centralized hiring pipeline.",
      icon: Users,
    },
    {
      title: "Anti-Cheat Signals",
      description: "Sentinel telemetry tracks client-side integrity metrics: tab switch counts, focus loss intervals, and copy-paste frequency.",
      icon: ShieldCheck,
    },
  ];

  return (
    <section id="for-companies" className="py-20 border-b border-[#2C3342] bg-[#12161F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Context & Recruiter CTAs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#181C26] border border-[#2C3342] text-[11px] font-mono text-[#C084FC]">
              <Building2 className="w-3.5 h-3.5" />
              <span>For Engineering Teams & Recruiters</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#EEF1F5] tracking-tight font-sans">
              Verified technical hiring with real coding signals
            </h2>

            <p className="text-sm text-[#9EABC0] leading-relaxed">
              Stop relying on keyword-stuffed resumes. Evaluate engineers through proctored challenges with execution profiling, anti-cheat detection, and verified match ratings.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register?role=company"
                className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-[#0A0D12] bg-[#00C8E5] hover:bg-[#22D3EE] transition-all inline-flex items-center gap-2"
              >
                <span>Create a recruiter account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/company/pricing"
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#EEF1F5] bg-[#1E2430] hover:bg-[#283040] border border-[#2C3342] transition-colors inline-flex items-center gap-1.5"
              >
                <DollarSign className="w-3.5 h-3.5 text-[#00C8E5]" />
                <span>View challenge pricing</span>
              </Link>
            </div>
          </div>

          {/* Right Column: 4 Pillars */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="rounded-xl border border-[#2C3342] bg-[#15181F] p-5 space-y-2.5 hover:border-[#C084FC]/30 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#C084FC]/10 border border-[#C084FC]/30 flex items-center justify-center text-[#C084FC]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-white">{p.title}</h3>
                  <p className="text-xs text-[#9EABC0] leading-relaxed">
                    {p.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
