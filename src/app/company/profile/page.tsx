"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Building2,
  Trophy,
  Users,
  PlusCircle,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowRight,
  AlertCircle,
  ExternalLink,
  Code2,
  CheckCircle2,
  Globe,
  Briefcase,
  DollarSign,
  MapPin,
  Calendar,
  Layers,
  Award,
  Zap,
  Mail,
  Edit3,
} from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/Sidebar";
import { DashboardHeader } from "@/components/dashboard/Header";

interface Challenge {
  id: string;
  title: string;
  slug: string;
  jobRole: string | null;
  salaryRange: string | null;
  location: string | null;
  minRatingRequired: number;
  durationMinutes: number;
  prizePool: string | null;
  status: string;
  createdAt: string;
  _count?: { participants: number };
}

interface CompanyData {
  id: string;
  name: string;
  industry: string;
  website: string | null;
  companySize: string;
  planTier: string;
  challengeCredits: number;
  isVerified: boolean;
  description?: string | null;
  createdAt?: string;
}

export default function CompanyProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      // Guard: Developers cannot access company profile workspace
      if ((session?.user as { role?: string })?.role !== "COMPANY") {
        router.push("/profile");
        return;
      }
      fetchCompanyProfile();
    }
  }, [status, session]);

  const fetchCompanyProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/company/challenges");
      const data = await res.json();

      if (!res.ok) {
        // Fallback for demo display if session company exists
        if (session?.user) {
          setCompany({
            id: (session.user as any).companyId || "demo-company",
            name: (session.user as any).companyName || "FinScale Global",
            industry: "Fintech & Algorithmic Trading",
            website: "https://finscale.io",
            companySize: "51-200 Employees",
            planTier: "PRO",
            challengeCredits: 3,
            isVerified: true,
            description:
              "FinScale builds high-throughput distributed transaction engines and real-time algorithmic infrastructure. We scout elite competitive coders with exceptional algorithmic clarity and memory discipline.",
            createdAt: "2026-01-15",
          });
        }
        setLoading(false);
        return;
      }

      setCompany(data.company);
      setChallenges(data.challenges || []);
      setLoading(false);
    } catch {
      setError("An unexpected error occurred while loading profile.");
      setLoading(false);
    }
  };

  const companyName = company?.name || (session?.user as any)?.companyName || "FinScale Global";
  const industry = company?.industry || "Technology";
  const website = company?.website || "https://finscale.io";
  const size = company?.companySize || "51-200 Employees";
  const planTier = company?.planTier || "PRO";
  const credits = company?.challengeCredits ?? 3;
  const isVerified = company?.isVerified ?? true;
  const recruiterName = session?.user?.name || "Company Recruiter";
  const recruiterEmail = session?.user?.email || "recruiter@finscale.io";

  const totalParticipants = challenges.reduce(
    (acc, c) => acc + (c._count?.participants || 0),
    0
  );

  return (
    <div className="min-h-screen bg-background text-slate-100 flex">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        <DashboardHeader user={session?.user} />

        <main className="p-6 md:p-8 space-y-8 max-w-7xl w-full mx-auto">
          {/* Top Brand Banner */}
          <div className="glass-card p-6 sm:p-8 rounded-3xl border border-surface-border relative overflow-hidden shadow-2xl bg-surface-card">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-nexus-blue/15 blur-[120px] pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Company Logo Capsule */}
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-nexus-blue via-cyan-400 to-emerald-400 p-1 shadow-[0_0_25px_rgba(59,130,246,0.35)] shrink-0">
                  <div className="w-full h-full rounded-[14px] bg-[#07090E] flex items-center justify-center font-bold text-2xl text-white">
                    <Building2 className="w-9 h-9 text-nexus-blue" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {companyName}
                    </h1>
                    {isVerified && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified Enterprise Partner
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-gradient-to-r from-nexus-blue to-emerald-500 text-white shadow-sm">
                      {planTier} PLAN
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                    {company?.description ||
                      "Enterprise hiring organization hosting competitive engineering sprints and algorithmic tracks on NEXUS. Scouting top quartile developers for principal and backend roles."}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-nexus-blue" /> {industry}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-nexus-purpleGlow" /> {size}
                    </span>
                    {website && (
                      <a
                        href={website.startsWith("http") ? website : `https://${website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors underline-offset-2 hover:underline"
                      >
                        <Globe className="w-3.5 h-3.5" /> {website.replace(/^https?:\/\//, "")}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Calendar className="w-3.5 h-3.5" /> Partner since 2026
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap sm:flex-col gap-2.5 shrink-0">
                <Link
                  href="/company/challenges/create"
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-blue to-emerald-500 hover:opacity-95 shadow-glow-blue flex items-center justify-center gap-2 transition-all"
                >
                  <PlusCircle className="w-4 h-4" /> Host New Challenge
                </Link>
                <Link
                  href="/company/pricing"
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-[#0C0F17] hover:bg-surface-border border border-surface-border flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" /> Upgrade Plan & Credits
                </Link>
              </div>
            </div>
          </div>

          {/* Key Hiring Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" /> Hosted Contests
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {challenges.length}
              </div>
              <div className="text-[11px] text-slate-400">Published hiring tracks</div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-nexus-blue" /> Evaluated Candidates
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {totalParticipants}
              </div>
              <div className="text-[11px] text-slate-400">Total joined participants</div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" /> Challenge Credits
              </div>
              <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                {credits} Credits
              </div>
              <div className="text-[11px] text-slate-400">Ready to publish sprints</div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-nexus-purpleGlow" /> Rating Tier Gate
              </div>
              <div className="text-xl font-extrabold text-white font-mono">1,200 - 1,850+</div>
              <div className="text-[11px] text-slate-400">Silver to Diamond Talent</div>
            </div>
          </div>

          {/* 2-Column Section: Left Tech Stack & Culture, Right Hiring Team Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT (2 Cols): Engineering Culture & Tech Stack */}
            <div className="lg:col-span-2 space-y-6">
              {/* Engineering Culture */}
              <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-nexus-blue" /> Engineering Philosophy & Culture
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  We look for builders who think in terms of algorithmic complexity, cache locality, and zero-downtime microservices. Our coding challenges test real systems patterns rather than rote trivia.
                </p>

                <div className="pt-2">
                  <div className="text-xs font-bold text-slate-400 uppercase font-mono mb-2.5">
                    Core Engineering Stack
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "TypeScript / Node.js",
                      "Rust",
                      "Go (Golang)",
                      "Python",
                      "Distributed Systems",
                      "PostgreSQL",
                      "Redis & Kafka",
                      "Docker & Kubernetes",
                      "Low-Latency Networking",
                    ].map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 rounded-xl bg-[#0C0F17] border border-surface-border text-xs font-semibold text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Hosted Contests List */}
              <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" /> Active Hiring Challenges ({challenges.length})
                  </h3>
                  <Link
                    href="/company/challenges/create"
                    className="text-xs font-bold text-nexus-blue hover:text-cyan-300 transition-colors flex items-center gap-1"
                  >
                    + New Contest
                  </Link>
                </div>

                {challenges.length === 0 ? (
                  <div className="p-8 rounded-xl bg-[#0C0F17] text-center space-y-3">
                    <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="text-xs text-slate-400">No active challenges published yet.</p>
                    <Link
                      href="/company/challenges/create"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-nexus-blue"
                    >
                      <PlusCircle className="w-3.5 h-3.5" /> Host Your First Challenge
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {challenges.map((c) => (
                      <div
                        key={c.id}
                        className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-nexus-blue/60 transition-all"
                      >
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white">{c.title}</h4>
                          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
                            {c.jobRole && <span className="text-slate-300 font-semibold">{c.jobRole}</span>}
                            {c.salaryRange && (
                              <span className="text-emerald-400 font-semibold">• {c.salaryRange}</span>
                            )}
                            <span className="text-amber-400">• Gate: {c.minRatingRequired}+ Elo</span>
                            <span>• {c.durationMinutes} mins</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right text-xs">
                            <span className="text-white font-bold">{c._count?.participants || 0}</span>
                            <span className="text-slate-400 ml-1">candidates</span>
                          </div>
                          <Link
                            href="/company/dashboard"
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-surface-dark border border-surface-border hover:border-nexus-blue transition-colors flex items-center gap-1"
                          >
                            Manage <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT (1 Col): Recruiter & Organization Identity */}
            <div className="space-y-6">
              {/* Recruiter Identity Card */}
              <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Talent Acquisition Lead
                </h3>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0C0F17] border border-surface-border">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-nexus-blue to-emerald-400 flex items-center justify-center font-bold text-sm text-white">
                    {recruiterName[0]?.toUpperCase() || "R"}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{recruiterName}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {recruiterEmail}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-400">
                  <div className="flex justify-between py-1 border-b border-surface-border/50">
                    <span>Account Role:</span>
                    <strong className="text-white font-mono">Enterprise Recruiter</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-surface-border/50">
                    <span>Organization ID:</span>
                    <strong className="text-slate-300 font-mono text-[11px]">
                      {company?.id ? `${company.id.slice(0, 12)}...` : "ORG-FINSCALE"}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-surface-border/50">
                    <span>Talent Pool Access:</span>
                    <strong className="text-emerald-400">Unrestricted Full Access</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Verification:</span>
                    <strong className="text-cyan-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Active & Verified
                    </strong>
                  </div>
                </div>
              </div>

              {/* Quick Perks & Direct Actions */}
              <div className="p-6 rounded-2xl bg-gradient-to-b from-surface-card to-[#0C0F17] border border-surface-border space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-nexus-purpleGlow" /> Recruiter Perks
                </h3>
                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Direct scorecard access with code playback and execution stats.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Rating tier qualification prevents unqualified candidate spam.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Automated plagiarism and tab-switching sentinel checks.</span>
                  </li>
                </ul>

                <Link
                  href="/company/dashboard"
                  className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-nexus-blue hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4" /> Go to Candidate Pipeline
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
