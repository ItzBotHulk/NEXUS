"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProblemStatement } from "@/components/editor/ProblemStatement";
import { MonacoCodeEditor } from "@/components/editor/MonacoEditor";
import { ConsolePanel } from "@/components/editor/ConsolePanel";
import { Play, CheckCircle2, RotateCcw, ArrowLeft, Swords, Code2 } from "lucide-react";

// Starter templates for multiple programming languages
const starterTemplates: Record<string, string> = {
  javascript: `function twoSum(nums, target) {\n    // Write your solution here\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const diff = target - nums[i];\n        if (map.has(diff)) return [map.get(diff), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`,
  python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []`,
  cpp: `#include <vector>\n#include <unordered_map>\n\nstd::vector<int> twoSum(std::vector<int>& nums, int target) {\n    std::unordered_map<int, int> seen;\n    for (int i = 0; i < nums.size(); i++) {\n        int diff = target - nums[i];\n        if (seen.find(diff) != seen.end()) return {seen[diff], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}`,
  java: `import java.util.HashMap;\n\npublic class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        HashMap<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int diff = target - nums[i];\n            if (map.containsKey(diff)) {\n                return new int[] { map.get(diff), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}`,
  go: `package main\n\nfunc twoSum(nums []int, target int) []int {\n    seen := make(map[int]int)\n    for i, num := range nums {\n        diff := target - num\n        if idx, ok := seen[diff]; ok {\n            return []int{idx, i}\n        }\n        seen[num] = i\n    }\n    return []int{}\n}`,
};

export default function ProblemStudioPage() {
  const params = useParams();
  const slug = (params?.id as string) || "two-sum";

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(starterTemplates["javascript"]);
  const [executing, setExecuting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    setCode(starterTemplates[newLang] || "// Write code here");
    setRunResult(null);
    setSubmissionResult(null);
  };

  const handleResetCode = () => {
    setCode(starterTemplates[language] || "// Write code here");
    setRunResult(null);
    setSubmissionResult(null);
  };

  const handleRunCode = async () => {
    setExecuting(true);
    setSubmissionResult(null);
    try {
      const res = await fetch("/api/execution/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          testCases: [
            { input: "[2,7,11,15], target = 9", expectedOutput: "[0,1]" },
            { input: "[3,2,4], target = 6", expectedOutput: "[1,2]" },
            { input: "[3,3], target = 6", expectedOutput: "[0,1]" },
          ],
        }),
      });
      const data = await res.json();
      setRunResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmitSolution = async () => {
    setExecuting(true);
    setRunResult(null);
    try {
      const res = await fetch("/api/execution/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, code, language }),
      });
      const data = await res.json();
      setSubmissionResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setExecuting(false);
    }
  };

  const mockProblem = {
    title: slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
    difficulty: "EASY",
    category: "Arrays & Hashing",
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have ***exactly one solution***, and you may not use the same element twice.

### Example 1:
\`\`\`
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
\`\`\`

### Example 2:
\`\`\`
Input: nums = [3,2,4], target = 6
Output: [1,2]
\`\`\`

### Constraints:
* \`2 <= nums.length <= 10^4\`
* \`-10^9 <= nums[i] <= 10^9\`
* \`-10^9 <= target <= 10^9\``,
    hints: [
      "Try iterating through the array while storing past values in a HashMap.",
      "Complement for current number is (target - nums[i]). Check if it exists in HashMap.",
    ],
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4">
      {/* Studio Top Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <Link
            href="/problems"
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-nexus-purpleGlow" /> {mockProblem.title}
            </h1>
            <div className="text-[11px] text-slate-400">Competitive Practice Mode</div>
          </div>
        </div>

        {/* Action Buttons & Language Selector */}
        <div className="flex items-center gap-3">
          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-background border border-surface-border text-xs text-nexus-purpleGlow font-mono font-bold focus:outline-none"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="go">Go</option>
          </select>

          {/* Reset Code */}
          <button
            onClick={handleResetCode}
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-slate-400 hover:text-white transition-colors text-xs font-semibold flex items-center gap-1"
            title="Reset code template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Run Code Button */}
          <button
            onClick={handleRunCode}
            disabled={executing}
            className="px-4 py-1.5 rounded-xl bg-surface-card hover:bg-surface-hover border border-nexus-blue/40 text-nexus-blue text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" /> Run Code
          </button>

          {/* Submit Solution Button */}
          <button
            onClick={handleSubmitSolution}
            disabled={executing}
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 text-white text-xs font-bold shadow-glow-purple transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Submit Solution
          </button>
        </div>
      </div>

      {/* Main Split Pane Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        {/* Left Side: Problem Statement & Hints (5 Cols) */}
        <div className="lg:col-span-5 h-full overflow-hidden">
          <ProblemStatement problem={mockProblem} />
        </div>

        {/* Right Side: Monaco Code Editor & Console Output (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-4 h-full min-h-0">
          {/* Top 60%: Monaco Editor */}
          <div className="flex-1 min-h-[300px]">
            <MonacoCodeEditor
              language={language}
              value={code}
              onChange={(val) => setCode(val || "")}
            />
          </div>

          {/* Bottom 40%: Output Console */}
          <div className="h-44">
            <ConsolePanel
              result={runResult}
              loading={executing}
              submissionResult={submissionResult}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
