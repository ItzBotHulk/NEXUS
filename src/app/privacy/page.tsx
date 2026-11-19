import Link from "next/link";
import { Shield, Lock, Eye, Database } from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";
import { LandingFooter } from "@/components/landing/Footer";

export const metadata = {
  title: "Privacy Policy — CodeQuest",
  description: "CodeQuest privacy policies, telemetry disclosures, and data protection practices.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas text-text flex flex-col justify-between">
      <LandingNavbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface border border-rule text-xs font-mono text-brand mb-3">
            <Shield className="w-3.5 h-3.5" />
            <span>Data Protection & Privacy</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted mt-2">
            Last updated: November 18, 2026. Effective immediately for all visitors and registered members.
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-muted">
          <section className="p-6 rounded-lg bg-surface border border-rule space-y-3">
            <h2 className="text-base font-semibold text-text flex items-center gap-2">
              <Eye className="w-4 h-4 text-brand" />
              1. Information We Collect
            </h2>
            <p>
              When you create an account, we collect your username, email address, role selection (Developer or Recruiter), and hashed authentication credentials. We do not sell or broker personal contact information to third parties.
            </p>
            <p>
              During competitive 1v1 battles and practice sessions, we record code submission text, execution timestamps, execution duration, and memory utilization to verify solution accuracy and calculate Elo rank updates.
            </p>
          </section>

          <section className="p-6 rounded-lg bg-surface border border-rule space-y-3">
            <h2 className="text-base font-semibold text-text flex items-center gap-2">
              <Lock className="w-4 h-4 text-verdict-pass" />
              2. Assessment & Anti-Cheat Telemetry
            </h2>
            <p>
              For proctored technical hiring challenges sponsored by verified companies, we collect client-side integrity telemetry: tab switch counts, window focus loss intervals, paste event volume, and keystroke burst cadence.
            </p>
            <p>
              We do not capture your webcam or microphone audio tracks during code execution unless you explicitly enter an audio lounge and grant live browser device permissions.
            </p>
          </section>

          <section className="p-6 rounded-lg bg-surface border border-rule space-y-3">
            <h2 className="text-base font-semibold text-text flex items-center gap-2">
              <Database className="w-4 h-4 text-brand-purple" />
              3. Data Retention & Deletion
            </h2>
            <p>
              You may request full account and submission history deletion at any time by contacting our security and compliance team at privacy@codequest.dev. Account data is purged within 30 days of confirmation.
            </p>
          </section>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
