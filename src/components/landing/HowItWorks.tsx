import { UserPlus, Swords, Trophy } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      number: "1",
      title: "Create an account",
      description: "Sign up in seconds as a Developer or Recruiter. Select your preferred programming languages and claim your competitive handle.",
      icon: UserPlus,
    },
    {
      number: "2",
      title: "Solve & battle to build rating",
      description: "Write solutions in our isolated sandboxed runner or queue up for 1v1 duels against peer coders to establish your verified Elo rating.",
      icon: Swords,
    },
    {
      number: "3",
      title: "Get noticed or join communities",
      description: "Pass rating gates for company technical challenges or collaborate with fellow algorithm enthusiasts in guild voice lounges.",
      icon: Trophy,
    },
  ];

  return (
    <section id="how-it-works" className="py-20 border-b border-[#2C3342] bg-[#101216]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#15181F] border border-[#2C3342] text-[11px] font-mono text-[#00C8E5] mb-3">
            <span>Competitive Progression</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#EEF1F5] tracking-tight font-sans">
            How it works
          </h2>
          <p className="mt-2 text-sm text-[#9EABC0] leading-relaxed">
            A three-step progression from account setup to verified skill benchmarking and industry recognition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.number}
                className="relative rounded-2xl bg-[#15181F] border border-[#2C3342] p-6 space-y-4 hover:border-[#00C8E5]/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#00C8E5]/10 border border-[#00C8E5]/30 flex items-center justify-center text-[#00C8E5]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-3xl font-extrabold font-mono text-[#9EABC0]/30 select-none">
                    0{s.number}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white">
                    {s.number}. {s.title}
                  </h3>
                  <p className="text-xs text-[#9EABC0] leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
