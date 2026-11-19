"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Trophy,
  ShieldCheck,
  Clock,
  ArrowRight,
  ArrowLeft,
  Building2,
  DollarSign,
  Briefcase,
  MapPin,
  CheckCircle2,
  Swords,
  Sparkles,
  Code2,
  AlertCircle,
  Play,
  Terminal,
  FileText,
  AlertTriangle,
  Lock,
  CheckSquare,
  Square,
  LogOut,
  Flame,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";

interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
  category: string;
  acceptanceRate: number;
}

interface Participant {
  id: string;
  score: number;
  problemsSolved: number;
  status: string;
  user: {
    id: string;
    username: string;
    profile: {
      rating: number;
      currentRank: string;
    } | null;
  };
}

interface ChallengeData {
  id: string;
  title: string;
  description: string;
  jobRole: string | null;
  salaryRange: string | null;
  location: string | null;
  minRatingRequired: number;
  durationMinutes: number;
  prizePool: string | null;
  company: {
    id: string;
    name: string;
    industry: string;
    isVerified: boolean;
  };
  participants: Participant[];
}

export default function ContestArenaPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const challengeId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [challenge, setChallenge] = useState<ChallengeData | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isRegistered, setIsRegistered] = useState(false);
  const [myParticipant, setMyParticipant] = useState<Participant | null>(null);
  const [error, setError] = useState("");

  // Pre-Arena Gate state
  const [hasEnteredArena, setHasEnteredArena] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Simulated countdown timer (starts at durationMinutes once entered)
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(5400); // 90 mins default

  useEffect(() => {
    if (challengeId) {
      // Check if candidate already entered the arena in this session
      const storedEntered = sessionStorage.getItem(`nexus_arena_entered_${challengeId}`);
      if (storedEntered === "true") {
        setHasEnteredArena(true);
      }
      fetchChallengeDetails();

      // Poll live leaderboard every 10 seconds
      const pollInterval = setInterval(() => {
        fetchChallengeDetails();
      }, 10000);
      return () => clearInterval(pollInterval);
    }
  }, [challengeId]);

  // Countdown timer only ticks when candidate enters the arena
  useEffect(() => {
    if (!hasEnteredArena) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [hasEnteredArena]);

  const fetchChallengeDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/company/challenges/${challengeId}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to load contest");
        setLoading(false);
        return;
      }

      setChallenge(data.challenge);
      setProblems(data.problems || []);
      setIsRegistered(data.isRegistered);
      setMyParticipant(data.myParticipant);
      if (data.challenge?.durationMinutes) {
        setTimeLeftSeconds(data.challenge.durationMinutes * 60);
      }
      setLoading(false);
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  };

  const handleEnterArena = () => {
    if (!acceptedTerms) return;
    sessionStorage.setItem(`nexus_arena_entered_${challengeId}`, "true");
    setHasEnteredArena(true);
  };

  const handleLeaveContest = () => {
    router.push("/opportunities");
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-slate-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Terminal className="w-8 h-8 text-nexus-purpleGlow animate-spin mx-auto" />
          <div className="text-sm text-slate-400">Loading Contest Arena...</div>
        </div>
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="min-h-screen bg-background text-slate-100 flex items-center justify-center p-4">
        <div className="glass-card p-8 rounded-2xl max-w-md w-full text-center space-y-4 border border-surface-border">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Contest Not Found</h2>
          <p className="text-xs text-slate-400">{error || "This contest could not be found."}</p>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-nexus-blue"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Opportunities
          </Link>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: RULES, REGULATIONS, PERKS & DURATION BRIEFING (PRE-ARENA GATE)
  // =========================================================================
  if (!hasEnteredArena) {
    return (
      <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
        <LandingNavbar />

        <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          {/* Top Back Breadcrumb */}
          <div className="mb-6">
            <button
              onClick={handleLeaveContest}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Opportunities
            </button>
          </div>

          {/* Main Rules Gate Container */}
          <div className="glass-card rounded-2xl border border-surface-border p-6 sm:p-10 relative overflow-hidden bg-surface-card space-y-8">
            <div className="absolute right-0 top-0 w-96 h-96 bg-nexus-purple/15 blur-[130px] pointer-events-none" />

            {/* Header with Company & Title */}
            <div className="border-b border-surface-border pb-6 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-dark border border-surface-border flex items-center justify-center font-bold text-nexus-blue">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      {challenge.company.name}
                      {challenge.company.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </h3>
                    <p className="text-xs text-slate-400">{challenge.company.industry}</p>
                  </div>
                </div>

                <div className="px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> PRE-ARENA BRIEFING
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
                {challenge.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {challenge.description}
              </p>
            </div>

            {/* Key Metrics / Duration / Perks Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
              <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-nexus-blue" /> Duration
                </div>
                <div className="text-lg font-extrabold text-white">
                  {challenge.durationMinutes} Minutes
                </div>
                <div className="text-[10px] text-amber-400">Timer starts upon entry</div>
              </div>

              <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-nexus-purpleGlow" /> Problems
                </div>
                <div className="text-lg font-extrabold text-white">
                  {problems.length} Challenges
                </div>
                <div className="text-[10px] text-slate-400">Algorithmic & Systems</div>
              </div>

              <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Rating Gate
                </div>
                <div className="text-lg font-extrabold text-emerald-400">
                  {challenge.minRatingRequired}+ Elo
                </div>
                <div className="text-[10px] text-slate-400">Qualified Candidate</div>
              </div>

              <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Role & Perks
                </div>
                <div className="text-sm font-extrabold text-white truncate">
                  {challenge.jobRole || "Engineer"}
                </div>
                <div className="text-[10px] text-emerald-400 font-semibold truncate">
                  {challenge.prizePool || challenge.salaryRange || "Direct Interview Round"}
                </div>
              </div>
            </div>

            {/* Rules & Regulations Section */}
            <div className="space-y-4 relative z-10">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-nexus-blue" /> Official Contest Rules & Regulations
              </h2>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">1. Strict Anti-Cheat & Plagiarism Monitoring</div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      CodeQuest Sentinel monitors tab switching, external window pastes, and automated code generation. Any detected anomalous activity results in immediate disqualification.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-nexus-blue/10 border border-nexus-blue/20 text-nexus-blue flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">2. Continuous Countdown Timer</div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Once you click &quot;Enter Coding Arena&quot;, the {challenge.durationMinutes}-minute countdown starts immediately and cannot be paused, reset, or extended under any circumstances.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">3. Automated Evaluation & Hidden Test Cases</div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Code submissions are executed against hidden edge cases with strict memory limits and execution runtime ceilings. Points are granted based on test cases passed and speed.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border flex items-start gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-nexus-purple/20 border border-nexus-purple/30 text-nexus-purpleGlow flex items-center justify-center shrink-0 mt-0.5">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">4. Direct Recruiter Hiring Review</div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      Top performers on the scoreboard are directly fast-tracked to {challenge.company.name}&apos;s engineering leadership team for interview vouchers and offer consideration.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms & Conditions Acceptance Checkbox */}
            <div className="p-4 rounded-xl bg-nexus-purple/10 border border-nexus-purple/30 space-y-3 relative z-10">
              <label
                onClick={() => setAcceptedTerms(!acceptedTerms)}
                className="flex items-center gap-3 cursor-pointer select-none"
              >
                <div className="shrink-0 text-nexus-purpleGlow">
                  {acceptedTerms ? (
                    <CheckSquare className="w-5 h-5 text-nexus-blue" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <span className="text-xs font-medium text-slate-200">
                  I have read, understood, and accept all contest rules, evaluation protocols, and the Sentinel anti-cheat agreement. I understand the timer will start immediately upon entry.
                </span>
              </label>
            </div>

            {/* Dual Action Buttons: Leave vs Enter Arena */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-surface-border relative z-10">
              <button
                type="button"
                onClick={handleLeaveContest}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-surface-border bg-[#0C0F17] hover:bg-surface-border/50 text-xs font-bold text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4 text-slate-400" />
                Leave Contest (Do Not Enter)
              </button>

              <button
                type="button"
                onClick={handleEnterArena}
                disabled={!acceptedTerms}
                className={`w-full sm:w-auto px-8 py-3.5 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2 shadow-lg ${
                  acceptedTerms
                    ? "bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple cursor-pointer scale-100 active:scale-95"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed opacity-50"
                }`}
              >
                <Swords className="w-4 h-4" />
                Accept Terms & Enter Coding Arena
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE CODING ARENA (TIMER RUNNING, PROBLEMS UNLOCKED)
  // =========================================================================
  return (
    <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
      <LandingNavbar />

      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Top Navigation & Status Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Exit Arena & Back to Opportunities
          </Link>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> LIVE CONTEST
            </span>
            <div className="px-3.5 py-1 rounded-full bg-surface-dark border border-surface-border text-xs font-mono font-bold text-white flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-nexus-blue" />
              <span>Time Left: {formatTimer(timeLeftSeconds)}</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Sentinel Anti-Cheat
            </div>
          </div>
        </div>

        {/* Hero Contest Header */}
        <div className="glass-card rounded-2xl border border-surface-border p-6 sm:p-8 mb-8 relative overflow-hidden bg-surface-card">
          <div className="absolute right-0 top-0 w-80 h-80 bg-nexus-purple/15 blur-[120px] pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-surface-dark border border-surface-border flex items-center justify-center font-bold text-nexus-blue">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                    {challenge.company.name}
                    {challenge.company.isVerified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </h2>
                  <p className="text-xs text-slate-400">{challenge.company.industry}</p>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                {challenge.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                {challenge.jobRole && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#0C0F17] text-white font-semibold">
                    {challenge.jobRole}
                  </span>
                )}
                {challenge.salaryRange && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 font-semibold flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> {challenge.salaryRange}
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-lg bg-[#0C0F17] text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {challenge.location || "Remote"}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0C0F17] text-amber-400 font-medium">
                  Gate: {challenge.minRatingRequired}+ Rating
                </span>
              </div>
            </div>

            {challenge.prizePool && (
              <div className="p-4 rounded-xl bg-nexus-purple/15 border border-nexus-purple/30 shrink-0 max-w-xs">
                <div className="text-xs font-bold uppercase text-nexus-purpleGlow flex items-center gap-1 mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Attached Bounty / Perk
                </div>
                <div className="text-sm font-extrabold text-white">{challenge.prizePool}</div>
              </div>
            )}
          </div>
        </div>

        {/* 2-Column Grid: Left Problems, Right Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: Assigned Algorithmic Problems */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-nexus-purpleGlow" /> Contest Problems (
                  {problems.length})
                </h2>
                <p className="text-xs text-slate-400">
                  Solve each challenge problem to earn points and climb the recruiter scorecard
                </p>
              </div>
            </div>

            {problems.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#0C0F17] border border-surface-border text-center text-xs text-slate-400">
                No specific problem sets linked yet.
              </div>
            ) : (
              <div className="space-y-4">
                {problems.map((prob, idx) => (
                  <div
                    key={prob.id}
                    className="p-5 rounded-2xl bg-surface-card border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-nexus-blue/60 transition-all group"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-[#0C0F17] border border-surface-border text-white text-xs font-mono font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-white group-hover:text-nexus-blue transition-colors">
                          {prob.title}
                        </h3>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            prob.difficulty === "HARD"
                              ? "bg-rose-500/20 text-rose-400"
                              : prob.difficulty === "MEDIUM"
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-emerald-500/20 text-emerald-400"
                          }`}
                        >
                          {prob.difficulty}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 pl-8.5">
                        Category: <strong className="text-slate-300">{prob.category}</strong> •
                        Acceptance Rate: {prob.acceptanceRate || 50}%
                      </div>
                    </div>

                    <Link
                      href={`/problems/${prob.slug}?contest=${challenge.id}`}
                      className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple flex items-center justify-center gap-2 shrink-0 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Launch in Studio
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Candidate Submission Instructions */}
            <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border space-y-2 text-xs text-slate-300">
              <h4 className="font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-nexus-blue" /> Evaluation Protocols:
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-slate-400 text-[11px] leading-relaxed">
                <li>Submit your solution in Python, TypeScript, C++, Java, or Go.</li>
                <li>Your submission runs against hidden edge test cases with strict runtime caps.</li>
                <li>
                  Upon contest end, recruiter engineering leads inspect the top ranked submissions
                  for code clarity, computational complexity, and interview invitations.
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT: Live Contest Standings */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" /> Contest Standings
                </h3>
                <span className="text-xs font-mono text-slate-400">
                  {challenge.participants?.length || 0} Participants
                </span>
              </div>

              {!challenge.participants || challenge.participants.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No submissions yet. Be the first to solve!
                </div>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {challenge.participants.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                        p.user.id === session?.user?.id
                          ? "bg-nexus-purple/20 border-nexus-purple text-white shadow-glow-purple"
                          : "bg-[#0C0F17] border-surface-border text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                            idx === 0
                              ? "bg-amber-400 text-black"
                              : idx === 1
                              ? "bg-slate-300 text-black"
                              : idx === 2
                              ? "bg-amber-600 text-white"
                              : "bg-surface-border text-slate-400"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            {p.user.username}
                            {p.user.id === session?.user?.id && (
                              <span className="text-[10px] text-nexus-purpleGlow">(You)</span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {p.user.profile?.rating || 1200} Elo
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-bold text-emerald-400">{p.score} pts</div>
                        <div className="text-[10px] text-slate-400">
                          {p.problemsSolved} solved
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
