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
  X,
  Save,
  RefreshCw,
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
  logo?: string | null;
  createdAt?: string;
}

export default function CompanyProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [error, setError] = useState("");

  // Edit Profile Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [editSuccess, setEditSuccess] = useState("");
  const [editForm, setEditForm] = useState({
    name: "",
    industry: "",
    website: "",
    companySize: "",
    description: "",
    logo: "",
  });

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

  const handleOpenEdit = () => {
    if (!company) return;
    setEditForm({
      name: company.name || "",
      industry: company.industry || "Technology",
      website: company.website || "",
      companySize: company.companySize || "11-50",
      description: company.description || "",
      logo: company.logo || "",
    });
    setEditError("");
    setEditSuccess("");
    setIsEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setEditError("");
    setEditSuccess("");

    try {
      const res = await fetch("/api/company/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const data = await res.json();

      if (!res.ok) {
        setEditError(data.error || "Failed to update company profile");
        setSaving(false);
        return;
      }

      setCompany(data.company);
      setEditSuccess("Profile updated successfully!");
      setTimeout(() => {
        setIsEditing(false);
        setEditSuccess("");
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setEditError("An unexpected network error occurred.");
    } finally {
      setSaving(false);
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
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <DashboardHeader />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Top Banner Profile Hero Card */}
          <div className="glass-card rounded-3xl border border-surface-border p-6 sm:p-8 relative overflow-hidden bg-surface-card shadow-2xl">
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
                      "Enterprise hiring organization hosting competitive engineering sprints and algorithmic tracks on CodeQuest. Scouting top quartile developers for principal and backend roles."}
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
                <button
                  onClick={handleOpenEdit}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-nexus-purple/20 hover:bg-nexus-purple/30 border border-nexus-purple/40 flex items-center justify-center gap-2 transition-all shadow-glow-purple"
                >
                  <Edit3 className="w-4 h-4 text-nexus-purpleGlow" /> Edit Company Profile
                </button>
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
              <div className="text-[11px] text-slate-400">1 credit = 1 published contest</div>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border space-y-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-nexus-purpleGlow" /> Verification Tier
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {isVerified ? "Level 3" : "Level 1"}
              </div>
              <div className="text-[11px] text-slate-400">
                {isVerified ? "Direct ATS & Code Playback" : "Standard Review"}
              </div>
            </div>
          </div>

          {/* 2-Column Section: Active Contests & Recruiter Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT (2 Cols): Hosted Challenges Table */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-nexus-blue" /> Organization Challenges ({challenges.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Live and past engineering challenges hosted by your recruiting workspace.
                  </p>
                </div>
                <Link
                  href="/company/challenges/create"
                  className="text-xs font-bold text-nexus-blue hover:text-blue-400 flex items-center gap-1"
                >
                  Create challenge <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="glass-card rounded-2xl border border-surface-border overflow-hidden bg-surface-card">
                {challenges.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
                    <div className="text-sm font-bold text-white">No Challenges Created Yet</div>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Use your challenge credits to publish your first competitive coding hackathon and scout top talent.
                    </p>
                    <Link
                      href="/company/challenges/create"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-nexus-blue"
                    >
                      <PlusCircle className="w-4 h-4" /> Create First Challenge
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-surface-border">
                    {challenges.map((c) => (
                      <div
                        key={c.id}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-hover/50 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm hover:text-nexus-blue transition-colors">
                              {c.title}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {c.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                            {c.jobRole && <span>Role: {c.jobRole}</span>}
                            <span>Gate: {c.minRatingRequired}+ ELO</span>
                            <span>Duration: {c.durationMinutes}m</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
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

            {/* RIGHT (1 Col): Recruiter Identity Card */}
            <div className="space-y-6">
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
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Active & Verified
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card bg-[#0C0F17] border border-surface-border rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-nexus-purpleGlow" /> Edit Company Profile
              </h2>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-surface-border"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            {editSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{editSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-surface-border text-white focus:outline-none focus:border-nexus-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Industry *</label>
                  <input
                    type="text"
                    required
                    value={editForm.industry}
                    onChange={(e) => setEditForm({ ...editForm, industry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-surface-border text-white focus:outline-none focus:border-nexus-blue"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Company Size</label>
                  <select
                    value={editForm.companySize}
                    onChange={(e) => setEditForm({ ...editForm, companySize: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-surface-border text-white focus:outline-none focus:border-nexus-blue"
                  >
                    <option value="1-10">1-10 Employees</option>
                    <option value="11-50">11-50 Employees</option>
                    <option value="51-200">51-200 Employees</option>
                    <option value="201-1000">201-1000 Employees</option>
                    <option value="1000+">1000+ Employees</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Website URL</label>
                <input
                  type="url"
                  placeholder="https://company.io"
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-surface-border text-white focus:outline-none focus:border-nexus-blue"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Company Description</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Tell candidates about your engineering culture and the roles you are hiring for..."
                  className="w-full px-3 py-2 rounded-xl bg-background border border-surface-border text-white focus:outline-none focus:border-nexus-blue leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-nexus-blue to-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-glow-blue disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
