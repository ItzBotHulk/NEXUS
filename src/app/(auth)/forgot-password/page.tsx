"use client";

import { useState } from "react";
import Link from "next/link";
import { Terminal, Mail, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    // Simulate secure dispatch
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#EEF1F5] flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 selection:bg-[#00C8E5]/20 selection:text-[#00C8E5]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center pt-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#12161F] border border-[#1E2430] hover:border-[#00C8E5]/50 transition-all group shadow-sm mb-6"
        >
          <div className="w-8 h-8 rounded-lg bg-[#00C8E5]/15 border border-[#00C8E5]/30 flex items-center justify-center text-[#00C8E5]">
            <Terminal className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-sm font-extrabold font-mono tracking-widest text-white">
              NEXUS
            </div>
          </div>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EEF1F5] tracking-tight">
          Reset your password
        </h1>
        <p className="mt-2 text-xs text-[#9EABC0]">
          Enter your registered account email to receive recovery instructions.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#12161F] py-8 px-6 sm:px-8 rounded-2xl border border-[#1E2430] shadow-2xl space-y-6">
          {submitted ? (
            <div className="p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430] text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#22C55E] mx-auto" />
              <div className="text-xs text-white font-semibold">
                Password Reset Instructions Sent
              </div>
              <p className="text-[11px] text-[#9EABC0] leading-relaxed">
                If an account exists for <span className="text-[#00C8E5] font-mono">{email}</span>, you will receive a secure reset link shortly.
              </p>
              <div className="pt-2">
                <Link
                  href="/login"
                  className="btn-primary w-full text-xs justify-center"
                >
                  Return to Sign in
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#9EABC0] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9EABC0] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@nexus.dev"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0A0D12] border border-[#2B3547] text-white text-xs font-mono placeholder-[#9EABC0]/50 focus:outline-none focus:border-[#00C8E5] focus:ring-1 focus:ring-[#00C8E5]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-xs font-bold text-[#0A0D12] bg-[#00C8E5] hover:bg-[#22D3EE] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? "Sending reset instructions..." : "Send Reset Instructions"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#1E2430] text-center">
            <Link
              href="/login"
              className="text-xs text-[#00C8E5] hover:underline"
            >
              Remembered your credentials? Sign in
            </Link>
          </div>
        </div>
      </div>

      <div className="py-6 text-center text-[11px] text-[#9EABC0]/60 font-mono">
        © 2026 NEXUS Platforms. Real-time competitive duels & verified hiring.
      </div>
    </div>
  );
}
