import Link from "next/link";
import { FileText, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";
import { LandingFooter } from "@/components/landing/Footer";

export const metadata = {
  title: "Terms of Service — CodeQuest",
  description: "Terms and conditions governing competition, hiring challenges, and platform access on CodeQuest.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas text-text flex flex-col justify-between">
      <LandingNavbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-rule text-xs font-mono text-brand mb-3">
            <FileText className="w-3.5 h-3.5" />
            <span>Platform Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text">
            Terms of Service
          </h1>
          <p className="text-sm text-muted mt-2">
            Last updated: November 18, 2026. Please read carefully before participating in duels or recruiter challenges.
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-muted">
          <section className="p-6 rounded-lg bg-surface border border-rule space-y-3">
            <h2 className="text-base font-semibold text-text flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand" />
              1. Acceptable Use & Fair Competition
            </h2>
            <p>
              CodeQuest is an algorithmic competition and verified technical assessment platform. Users agree to write original solutions during rated 1v1 battles and proctored hiring contests.
            </p>
            <p>
              Use of automated solver bots, proxy test runners, or collusion between matched accounts will result in immediate disqualification, rating forfeiture, and permanent account suspension.
            </p>
          </section>

          <section className="p-6 rounded-lg bg-surface border border-rule space-y-3">
            <h2 className="text-base font-semibold text-text flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-verdict-pass" />
              2. Sandboxed Code Execution
            </h2>
            <p>
              All code submitted to CodeQuest is executed inside isolated worker sandboxes. Attempting to bypass kernel namespaces, probe host sockets, or execute denial-of-service loops is strictly prohibited and logged with client IP signatures.
            </p>
          </section>

          <section className="p-6 rounded-lg bg-surface border border-rule space-y-3">
            <h2 className="text-base font-semibold text-text flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-verdict-wa" />
              3. Recruiter Challenges & Subscriptions
            </h2>
            <p>
              Recruiter accounts may create assessment challenges and review candidate submissions. B2B challenge credits and subscriptions are billed via Stripe and subject to the cancellation terms displayed on the challenge pricing schedule.
            </p>
          </section>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
