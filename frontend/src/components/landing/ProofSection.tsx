import { Users, FileCode, Swords } from "lucide-react";

interface ProofStats {
  users: number;
  problems: number;
  battles: number;
}

export function ProofSection({ stats }: { stats?: ProofStats }) {
  // If numbers are small or zero (per requirements), completely hide the section instead of faking it
  if (!stats || stats.users < 100 || stats.problems < 50 || stats.battles < 50) {
    return null;
  }

  return (
    <section className="py-16 border-b border-[#2C3342] bg-[#101216]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-[#2C3342] bg-[#15181F] p-6 text-center space-y-2">
            <div className="w-8 h-8 rounded-lg bg-[#00C8E5]/10 border border-[#00C8E5]/30 flex items-center justify-center text-[#00C8E5] mx-auto">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-white">
              {stats.users.toLocaleString()}
            </div>
            <div className="text-xs text-[#9EABC0] font-semibold uppercase tracking-wider">
              Registered Developers
            </div>
          </div>

          <div className="rounded-xl border border-[#2C3342] bg-[#15181F] p-6 text-center space-y-2">
            <div className="w-8 h-8 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/30 flex items-center justify-center text-[#22C55E] mx-auto">
              <FileCode className="w-4 h-4" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-white">
              {stats.problems.toLocaleString()}
            </div>
            <div className="text-xs text-[#9EABC0] font-semibold uppercase tracking-wider">
              Algorithmic Problems
            </div>
          </div>

          <div className="rounded-xl border border-[#2C3342] bg-[#15181F] p-6 text-center space-y-2">
            <div className="w-8 h-8 rounded-lg bg-[#C084FC]/10 border border-[#C084FC]/30 flex items-center justify-center text-[#C084FC] mx-auto">
              <Swords className="w-4 h-4" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-white">
              {stats.battles.toLocaleString()}
            </div>
            <div className="text-xs text-[#9EABC0] font-semibold uppercase tracking-wider">
              1v1 Duels Completed
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
