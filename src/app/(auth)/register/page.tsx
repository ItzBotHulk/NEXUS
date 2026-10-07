"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  Terminal,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  Building2,
  Code2,
  Globe,
  Sparkles,
  Trophy,
  CheckCircle2,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"USER" | "COMPANY">("USER");

  // Common fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Company-specific fields
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("Technology");
  const [companySize, setCompanySize] = useState("11-50");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError("");
    setLoading(true);

    try {
      const payload: Record<string, string> = {
        role,
        username,
        email,
        password,
      };

      if (role === "COMPANY") {
        if (!companyName.trim()) {
          setError("Please provide your company or organization name.");
          setLoading(false);
          return;
        }
        payload.companyName = companyName;
        payload.website = website;
        payload.industry = industry;
        payload.companySize = companySize;
      }

      const isProdVercel =
        typeof window !== "undefined" && window.location.hostname.includes("vercel.app");
      const backendUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        (isProdVercel ? "https://nexus-wblh.onrender.com" : "");
      const registerEndpoint =
        backendUrl && !backendUrl.includes("localhost:3000")
          ? `${backendUrl}/api/auth/register`
          : "/api/auth/register";

      const res = await fetch(registerEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to register account");
        setLoading(false);
        return;
      }

      // Auto sign in after registration
      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signInRes?.error) {
        router.push("/login");
      } else {
        if (role === "COMPANY") {
          router.push("/company/dashboard");
        } else {
          router.push("/rules");
        }
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-nexus-blue/15 blur-[140px] rounded-full pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-xl relative z-10 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-5 group">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-nexus-purple to-nexus-blue p-0.5 shadow-glow-purple">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <Terminal className="w-6 h-6 text-nexus-purpleGlow" />
            </div>
          </div>
          <span className="text-2xl font-bold font-mono text-white tracking-wider">NEXUS</span>
        </Link>
        <h2 className="text-3xl font-extrabold text-white">Create Your NEXUS Account</h2>
        <p className="mt-2 text-sm text-slate-400">
          Join the developer arena or recruit proven engineering talent
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl relative z-10 px-4">
        {/* Role Selection Switcher */}
        <div className="grid grid-cols-2 gap-3 mb-6 p-1.5 rounded-2xl bg-surface-dark border border-surface-border">
          <button
            type="button"
            onClick={() => {
              setRole("USER");
              setError("");
            }}
            className={`flex items-start gap-3 p-3.5 rounded-xl text-left transition-all duration-200 ${
              role === "USER"
                ? "bg-gradient-to-r from-nexus-purple/20 to-nexus-blue/20 border border-nexus-purple/50 shadow-glow-purple"
                : "border border-transparent hover:bg-surface-card/60 text-slate-400"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                role === "USER" ? "bg-nexus-purple text-white" : "bg-surface-card text-slate-400"
              }`}
            >
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                Developer / Coder
                {role === "USER" && <CheckCircle2 className="w-3.5 h-3.5 text-nexus-purpleGlow" />}
              </div>
              <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                Compete, boost rating, get discovered by tech companies.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole("COMPANY");
              setError("");
            }}
            className={`flex items-start gap-3 p-3.5 rounded-xl text-left transition-all duration-200 ${
              role === "COMPANY"
                ? "bg-gradient-to-r from-nexus-blue/20 to-emerald-500/20 border border-nexus-blue/50 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                : "border border-transparent hover:bg-surface-card/60 text-slate-400"
            }`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                role === "COMPANY" ? "bg-nexus-blue text-white" : "bg-surface-card text-slate-400"
              }`}
            >
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-1.5">
                Company / Recruiter
                {role === "COMPANY" && <CheckCircle2 className="w-3.5 h-3.5 text-nexus-blue" />}
              </div>
              <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                Host rated coding challenges, set qualification gates & hire.
              </p>
            </div>
          </button>
        </div>

        <div className="glass-card py-7 px-6 sm:px-9 rounded-2xl border border-surface-border shadow-2xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {role === "COMPANY" && (
            <div className="mb-5 p-3 rounded-xl bg-nexus-blue/10 border border-nexus-blue/30 text-xs text-slate-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-nexus-blue shrink-0" />
                <span>Includes 1 complimentary hiring challenge on sign up</span>
              </div>
              <Link
                href="/company/pricing"
                className="text-nexus-blue hover:underline font-semibold shrink-0"
              >
                View Plans
              </Link>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit} method="POST">
            {/* COMPANY SPECIFIC: Company Name */}
            {role === "COMPANY" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                    Company / Organization Name *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Stripe, Acme Robotics"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-blue focus:ring-1 focus:ring-nexus-blue transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                      Website (Optional)
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://company.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-blue focus:ring-1 focus:ring-nexus-blue transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                      Industry
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#141824] border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-blue transition-all cursor-pointer"
                    >
                      <option value="Technology" className="bg-[#141824] text-white py-2">Technology & SaaS</option>
                      <option value="Fintech" className="bg-[#141824] text-white py-2">Fintech & Banking</option>
                      <option value="AI / Robotics" className="bg-[#141824] text-white py-2">AI & Machine Learning</option>
                      <option value="Gaming" className="bg-[#141824] text-white py-2">Gaming & Interactive</option>
                      <option value="E-Commerce" className="bg-[#141824] text-white py-2">E-Commerce & Retail</option>
                      <option value="Security" className="bg-[#141824] text-white py-2">Cybersecurity</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                {role === "COMPANY" ? "Recruiter / Lead Username *" : "Username *"}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={role === "COMPANY" ? "sarah_recruiter" : "alex_coder"}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-purple focus:ring-1 focus:ring-nexus-purple transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                {role === "COMPANY" ? "Work Email Address *" : "Email Address *"}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === "COMPANY" ? "sarah@company.com" : "alex@nexus.dev"}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-purple focus:ring-1 focus:ring-nexus-purple transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-purple focus:ring-1 focus:ring-nexus-purple transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-2 ${
                role === "COMPANY"
                  ? "bg-gradient-to-r from-nexus-blue to-emerald-500 hover:opacity-95 shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                  : "bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple"
              }`}
            >
              {loading ? (
                "Creating Account..."
              ) : role === "COMPANY" ? (
                <>
                  Create Company Account <Building2 className="w-4 h-4" />
                </>
              ) : (
                <>
                  Join Developer Arena <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-surface-border flex items-center justify-between text-xs text-slate-400">
            <span>
              Already registered?{" "}
              <Link href="/login" className="font-semibold text-nexus-purpleGlow hover:underline">
                Sign in
              </Link>
            </span>

            {role === "COMPANY" && (
              <Link
                href="/company/pricing"
                className="font-medium text-nexus-blue hover:underline flex items-center gap-1"
              >
                <Trophy className="w-3.5 h-3.5" /> Challenge Pricing
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
