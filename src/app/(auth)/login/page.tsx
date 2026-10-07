"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Terminal, Lock, Mail, ArrowRight, AlertCircle, Building2, Code2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError(res.error || "Invalid email or password");
        setLoading(false);
      } else {
        // Retrieve session to inspect user role
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        
        if (sessionData?.user?.role === "COMPANY") {
          router.push("/company/dashboard");
        } else {
          router.push("/dashboard");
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
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[320px] bg-nexus-purple/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-6 group">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-nexus-purple to-nexus-blue p-0.5 shadow-glow-purple">
            <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
              <Terminal className="w-6 h-6 text-nexus-purpleGlow" />
            </div>
          </div>
          <span className="text-2xl font-bold font-mono text-white tracking-wider">NEXUS</span>
        </Link>
        <h2 className="text-2xl font-extrabold text-white">Welcome back</h2>
        <p className="mt-2 text-sm text-slate-400">
          Sign in to your Developer workspace or Company recruiter portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="glass-card py-8 px-6 sm:px-10 rounded-2xl border border-surface-border shadow-2xl">
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit} method="POST">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@nexus.dev or name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-purple focus:ring-1 focus:ring-nexus-purple transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-white text-sm focus:outline-none focus:border-nexus-purple focus:ring-1 focus:ring-nexus-purple transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Authenticating..."
              ) : (
                <>
                  Sign In <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-surface-border text-center">
            <p className="text-xs text-slate-400">
              Don't have an account?{" "}
              <Link href="/register" className="font-semibold text-nexus-purpleGlow hover:underline">
                Create Developer or Company Account
              </Link>
            </p>
          </div>
        </div>

        {/* Quick Helper hint */}
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-nexus-purpleGlow" />
            <span>Developers</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-nexus-blue" />
            <span>Companies & Hiring</span>
          </div>
        </div>
      </div>
    </div>
  );
}
