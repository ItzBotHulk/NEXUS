"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Trophy,
  ShieldCheck,
  Clock,
  ArrowRight,
  Building2,
  DollarSign,
  Briefcase,
  MapPin,
  Lock,
  Unlock,
  CheckCircle2,
  Swords,
  Sparkles,
  Users,
  Search,
  Filter,
  Flame,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";
import { LandingFooter } from "@/components/landing/Footer";

interface Challenge {
  id: string;
  title: string;
  description: string;
  jobRole: string | null;
  salaryRange: string | null;
  location: string | null;
  minRatingRequired: number;
  durationMinutes: number;
  prizePool: string | null;
  createdAt: string;
  isRegistered?: boolean;
  company: {
    id: string;
    name: string;
    logo: string | null;
    industry: string;
    isVerified: boolean;
  };
  _count: { participants: number };
}

export default function OpportunitiesPage() {
  const { data: session } = useSession();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState<number>(1200);
  const [search, setSearch] = useState("");
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [scoutedEnabled, setScoutedEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "registered">("all");

  useEffect(() => {
    fetchChallenges();
    if (session?.user) {
      fetchUserProfile();
    }
  }, [session]);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/company/challenges?public=true");
      if (res.ok) {
        const data: Challenge[] = await res.json();
        setChallenges(data);

        // Pre-populate registeredIds from backend response
        const alreadyRegistered = data
          .filter((c) => c.isRegistered)
          .map((c) => c.id);
        setRegisteredIds(alreadyRegistered);
      }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const res = await fetch("/api/user/profile");
      if (res.ok) {
        const data = await res.json();
        if (data?.rating) {
          setUserRating(data.rating);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRegister = async (challengeId: string, minRating: number) => {
    if (!session) {
      alert("Please sign in or create an account to enter this challenge.");
      return;
    }

    if (userRating < minRating) {
      alert(
        `Rating Gate Locked: You need a minimum rating of ${minRating} (Your current rating is ${userRating}). Win more 1v1 arena battles to level up!`
      );
      return;
    }

    setRegisteringId(challengeId);
    try {
      const res = await fetch(`/api/company/challenges/${challengeId}/register`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to register");
      } else {
        alert(data.message || "Registration successful! You can now Enter the Arena.");
        setRegisteredIds((prev) => [...prev, challengeId]);
      }
    } catch {
      alert("An unexpected error occurred.");
    } finally {
      setRegisteringId(null);
    }
  };

  // Filter by Tab and Search Query
  const displayedChallenges = challenges.filter((c) => {
    const isReg = registeredIds.includes(c.id) || c.isRegistered;
    if (activeTab === "registered" && !isReg) {
      return false;
    }

    const q = search.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.company?.name.toLowerCase().includes(q) ||
      (c.jobRole && c.jobRole.toLowerCase().includes(q))
    );
  });

  const registeredCount = challenges.filter(
    (c) => registeredIds.includes(c.id) || c.isRegistered
  ).length;

  return (
    <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
      <LandingNavbar />

      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Top Hero / Banner */}
        <div className="glass-card rounded-3xl border border-surface-border p-8 sm:p-10 mb-8 relative overflow-hidden bg-surface-card">
          <div className="absolute right-0 top-0 w-96 h-96 bg-nexus-purple/15 blur-[130px] pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-nexus-purple/20 text-nexus-purpleGlow text-xs font-semibold mb-3">
                <Trophy className="w-3.5 h-3.5" />
                <span>Verified Career Opportunities</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
                Company Hiring Challenges & Hackathons
              </h1>
              <p className="text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
                Skip traditional resume screening. Compete in company-sponsored algorithmic challenges,
                clear their rating bar, and earn direct interview offers and signing bonuses.
              </p>
            </div>

            {/* Candidate Rating & Scout Status Card */}
            <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border shrink-0 min-w-[280px]">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-surface-border">
                <div className="text-xs text-slate-400">Your NEXUS Rating</div>
                <div className="font-mono text-base font-bold text-nexus-blue">
                  {userRating} Elo
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">Get Scouted Mode</div>
                  <div className="text-[10px] text-slate-400">Visible to vetted companies</div>
                </div>
                <button
                  onClick={() => setScoutedEnabled(!scoutedEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                    scoutedEnabled ? "bg-emerald-500" : "bg-surface-border"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      scoutedEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs: All vs Registered Contests */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === "all"
                ? "bg-nexus-purple text-white shadow-glow-purple"
                : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"
            }`}
          >
            <Trophy className="w-4 h-4" /> All Hiring Challenges ({challenges.length})
          </button>

          <button
            onClick={() => setActiveTab("registered")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === "registered"
                ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"
            }`}
          >
            <Swords className="w-4 h-4" /> My Registered Contests
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                activeTab === "registered"
                  ? "bg-black/30 text-white"
                  : "bg-emerald-500/20 text-emerald-400"
              }`}
            >
              {registeredCount}
            </span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, title, role..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-white text-xs focus:outline-none focus:border-nexus-blue transition-all"
            />
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="text-xs text-slate-400">
              Showing {displayedChallenges.length} challenges
            </span>
          </div>
        </div>

        {/* Challenge Cards Feed */}
        {loading ? (
          <div className="p-16 text-center text-slate-400 text-sm">
            Scanning active company challenges...
          </div>
        ) : displayedChallenges.length === 0 ? (
          <div className="p-16 text-center rounded-2xl border border-surface-border bg-surface-card/60">
            <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">
              {activeTab === "registered"
                ? "No Registered Contests Yet"
                : "No Challenges Found"}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
              {activeTab === "registered"
                ? "You haven't entered any hiring contests yet. Browse the challenge catalog, clear the rating gate, and register to compete!"
                : "There are currently no challenges matching your search."}
            </p>
            {activeTab === "registered" && (
              <button
                onClick={() => setActiveTab("all")}
                className="py-2.5 px-5 rounded-xl text-xs font-bold text-white bg-nexus-purple hover:bg-nexus-purple/90 inline-flex items-center gap-2"
              >
                Browse All Challenges
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayedChallenges.map((ch) => {
              const isRegistered = registeredIds.includes(ch.id) || ch.isRegistered;
              const isQualified = userRating >= ch.minRatingRequired;
              const deficit = ch.minRatingRequired - userRating;

              return (
                <div
                  key={ch.id}
                  className={`rounded-2xl border bg-surface-card p-6 flex flex-col justify-between transition-all relative overflow-hidden group ${
                    isRegistered
                      ? "border-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.15)]"
                      : "border-surface-border hover:border-surface-border/90"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Company info & Rating Gate Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#0C0F17] border border-surface-border flex items-center justify-center font-bold text-nexus-blue text-sm">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white flex items-center gap-1.5">
                            {ch.company?.name || "Company"}
                            {ch.company?.isVerified && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {ch.company?.industry || "Technology"} • {ch.location || "Remote"}
                          </div>
                        </div>
                      </div>

                      {/* Registration / Rating Gate Badge */}
                      {isRegistered ? (
                        <div className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Registered</span>
                        </div>
                      ) : (
                        <div
                          className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 ${
                            isQualified
                              ? "bg-nexus-blue/10 text-nexus-blue border border-nexus-blue/30"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {isQualified ? (
                            <>
                              <Unlock className="w-3.5 h-3.5" />
                              <span>Gate Met ({ch.minRatingRequired}+)</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>Gate: {ch.minRatingRequired}+</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-base font-bold text-white mb-1 group-hover:text-nexus-blue transition-colors">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {ch.description}
                      </p>
                    </div>

                    {/* Metadata chips */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-surface-border/60 text-xs">
                      {ch.jobRole && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#0C0F17] text-slate-300 font-medium">
                          {ch.jobRole}
                        </span>
                      )}
                      {ch.salaryRange && (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 font-semibold flex items-center gap-1">
                          <DollarSign className="w-3 h-3" /> {ch.salaryRange}
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-lg bg-[#0C0F17] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {ch.durationMinutes} mins
                      </span>
                    </div>

                    {ch.prizePool && (
                      <div className="p-2.5 rounded-xl bg-nexus-purple/10 border border-nexus-purple/20 text-xs text-slate-300 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-nexus-purpleGlow shrink-0" />
                        <span className="font-medium text-white">{ch.prizePool}</span>
                      </div>
                    )}
                  </div>

                  {/* ACTION BUTTON: ENTER ARENA OR REGISTER */}
                  <div className="mt-6 pt-4 border-t border-surface-border">
                    {isRegistered ? (
                      // THE "ENTER ARENA" BUTTON FOR REGISTERED DEVELOPERS
                      <Link
                        href={`/opportunities/contest/${ch.id}`}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-nexus-blue hover:opacity-95 text-white text-xs font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2"
                      >
                        <Swords className="w-4 h-4" /> Enter Arena & Solve Problems <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : isQualified ? (
                      <button
                        onClick={() => handleRegister(ch.id, ch.minRatingRequired)}
                        disabled={registeringId === ch.id}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-nexus-blue to-nexus-purple hover:opacity-95 text-white text-xs font-bold transition-all shadow-glow-purple flex items-center justify-center gap-2"
                      >
                        {registeringId === ch.id ? (
                          "Registering..."
                        ) : (
                          <>
                            Register for Contest <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-center justify-between">
                          <span>
                            Locked: You need +{deficit} rating to qualify for this hiring track.
                          </span>
                        </div>
                        <Link
                          href="/battle"
                          className="w-full py-2 rounded-xl bg-[#0C0F17] hover:bg-surface-border text-slate-300 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-2"
                        >
                          <Swords className="w-3.5 h-3.5 text-nexus-purpleGlow" /> Play 1v1 Arena
                          to Level Up Rating
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <LandingFooter />
    </div>
  );
}
