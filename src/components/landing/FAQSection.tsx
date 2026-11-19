import { HelpCircle, Shield, Trophy, Eye, Lock } from "lucide-react";

export function FAQSection() {
  const faqs = [
    {
      question: "How is user-submitted code executed safely?",
      answer: "All code executes inside isolated worker sandbox processes with strict CPU quotas, a maximum runtime limit of 2,000ms, and 256MB memory caps. Sockets and external network interfaces are completely disabled during test execution.",
      icon: Shield,
    },
    {
      question: "How does the rating and matchmaking system work?",
      answer: "CodeQuest implements an automated Elo rating algorithm starting at 1200. Duels match players within ±350 Elo. Ratings adjust after every duel based on outcome, time elapsed, and relative opponent difficulty.",
      icon: Trophy,
    },
    {
      question: "What integrity and anti-cheat signals are monitored?",
      answer: "During proctored hiring challenges, CodeQuest monitors client-side integrity signals: window focus loss, tab switch frequency, paste volume spikes, and submission timeline diffs. No unauthorized webcam or mic access is ever performed.",
      icon: Lock,
    },
    {
      question: "How is candidate privacy protected?",
      answer: "Your contact details and resumes are never sold or surfaced in public directories. Hiring recruiters can only view your verified challenge scores, Elo rank, and submission code when you actively participate in their challenges.",
      icon: Eye,
    },
  ];

  return (
    <section className="py-20 border-b border-[#2C3342] bg-[#12161F]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#181C26] border border-[#2C3342] text-[11px] font-mono text-[#00C8E5] mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#EEF1F5] tracking-tight font-sans">
            Technical disclosures & answers
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#9EABC0] leading-relaxed">
            Direct explanations of code execution safety, ranking mechanics, and data privacy.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq) => {
            const Icon = faq.icon;
            return (
              <div
                key={faq.question}
                className="rounded-xl border border-[#2C3342] bg-[#15181F] p-5 space-y-2 hover:border-[#00C8E5]/30 transition-colors"
              >
                <h3 className="text-sm font-bold text-white flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#00C8E5] shrink-0" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs text-[#9EABC0] leading-relaxed pl-6.5">
                  {faq.answer}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
