export interface AntiCheatInput {
  tabSwitchCount?: number;
  pasteCount?: number;
  totalPastedChars?: number;
  devtoolsDetected?: boolean;
}

export interface SentinelEvaluation {
  riskScore: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  flags: string[];
  plagiarismSimilarity: number;
  metrics: {
    tabSwitches: number;
    largePastes: number;
    pastedVolume: number;
  };
}

// Tokenize and normalize code for plagiarism similarity comparison
export function normalizeCode(code: string): string[] {
  if (!code) return [];

  // 1. Remove comments (single line and multi line)
  const noComments = code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "")
    .replace(/#.*$/gm, "");

  // 2. Tokenize words and symbols
  const rawTokens = noComments.match(/[a-zA-Z_][a-zA-Z0-9_]*|[0-9]+|==|!=|<=|>=|\+\+|--|&&|\|\||[{}()[\];,.<>+\-*/%=]/g) || [];

  // 3. Normalize identifiers (replace variable/function names with canonical symbols)
  const identifierMap = new Map<string, string>();
  let identifierCounter = 0;

  const keywords = new Set([
    "function", "def", "class", "return", "if", "else", "for", "while",
    "let", "const", "var", "import", "from", "export", "public", "private",
    "int", "string", "boolean", "void", "true", "false", "null", "undefined",
    "std", "cout", "cin", "vector", "include"
  ]);

  return rawTokens.map((token) => {
    if (keywords.has(token) || /^[0-9]+$/.test(token) || token.length === 1) {
      return token;
    }
    if (!identifierMap.has(token)) {
      identifierMap.set(token, `v_${identifierCounter++}`);
    }
    return identifierMap.get(token)!;
  });
}

// Compute N-gram Jaccard similarity between two token lists
export function computeSimilarity(tokensA: string[], tokensB: string[], n = 3): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const ngramsA = new Set<string>();
  const ngramsB = new Set<string>();

  for (let i = 0; i <= tokensA.length - n; i++) {
    ngramsA.add(tokensA.slice(i, i + n).join("_"));
  }
  for (let i = 0; i <= tokensB.length - n; i++) {
    ngramsB.add(tokensB.slice(i, i + n).join("_"));
  }

  if (ngramsA.size === 0 || ngramsB.size === 0) return 0;

  let intersection = 0;
  for (const gram of ngramsA) {
    if (ngramsB.has(gram)) intersection++;
  }

  const union = ngramsA.size + ngramsB.size - intersection;
  return Math.round((intersection / union) * 100);
}

// Evaluate candidate submission against Sentinel heuristics and peer submissions
export function evaluateSentinel(
  telemetry: AntiCheatInput = {},
  code: string,
  peerCodes: string[] = []
): SentinelEvaluation {
  const flags: string[] = [];
  let score = 0;

  const tabSwitches = telemetry.tabSwitchCount || 0;
  const pasteCount = telemetry.pasteCount || 0;
  const pastedVolume = telemetry.totalPastedChars || 0;
  const devtools = !!telemetry.devtoolsDetected;

  // 1. Tab switch heuristics
  if (tabSwitches >= 6) {
    flags.push("EXCESSIVE_TAB_SWITCHING");
    score += Math.min(40, tabSwitches * 7);
  } else if (tabSwitches >= 2) {
    flags.push("MODERATE_TAB_SWITCHING");
    score += tabSwitches * 5;
  }

  // 2. Large paste heuristics
  if (pasteCount >= 3 || pastedVolume > 400) {
    flags.push("BULK_CODE_PASTING");
    score += Math.min(45, pasteCount * 12 + Math.floor(pastedVolume / 50));
  } else if (pasteCount >= 1) {
    flags.push("PASTE_DETECTED");
    score += 15;
  }

  // 3. Devtools heuristics
  if (devtools) {
    flags.push("BROWSER_DEVTOOLS_OPENED");
    score += 25;
  }

  // 4. Plagiarism AST/Token check against peer submissions
  let maxPlagiarismSimilarity = 0;
  if (code && peerCodes.length > 0) {
    const candidateTokens = normalizeCode(code);
    for (const peerCode of peerCodes) {
      if (!peerCode) continue;
      const peerTokens = normalizeCode(peerCode);
      const similarity = computeSimilarity(candidateTokens, peerTokens);
      if (similarity > maxPlagiarismSimilarity) {
        maxPlagiarismSimilarity = similarity;
      }
    }
  }

  if (maxPlagiarismSimilarity >= 80) {
    flags.push("HIGH_CODE_SIMILARITY_MATCH");
    score += 35;
  } else if (maxPlagiarismSimilarity >= 60) {
    flags.push("MODERATE_CODE_SIMILARITY");
    score += 15;
  }

  const finalScore = Math.min(100, Math.max(0, score));
  let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
  if (finalScore >= 60) {
    riskLevel = "HIGH";
  } else if (finalScore >= 25) {
    riskLevel = "MEDIUM";
  }

  return {
    riskScore: finalScore,
    riskLevel,
    flags,
    plagiarismSimilarity: maxPlagiarismSimilarity,
    metrics: {
      tabSwitches,
      largePastes: pasteCount,
      pastedVolume,
    },
  };
}
