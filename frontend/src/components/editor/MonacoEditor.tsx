"use client";

import { useState, useEffect } from "react";
import Editor, { loader } from "@monaco-editor/react";

interface MonacoEditorProps {
  language: string;
  value: string;
  onChange: (val: string | undefined) => void;
  theme?: string;
}

export function MonacoCodeEditor({ language, value, onChange, theme = "vs-dark" }: MonacoEditorProps) {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [monacoFailed, setMonacoFailed] = useState(false);

  useEffect(() => {
    // If Monaco fails to load (e.g. offline / CDN blocked), switch cleanly to interactive code editor
    loader.init().catch((err) => {
      console.warn("Monaco CDN unavailable, falling back to built-in code editor", err);
      setMonacoFailed(true);
    });
  }, []);

  if (monacoFailed) {
    return (
      <div className="w-full h-full min-h-[350px] bg-[#0d1017] rounded-xl overflow-hidden border border-surface-border flex flex-col p-4 text-slate-300 font-mono text-xs">
        <div className="text-slate-500 mb-2 text-[11px] font-sans flex items-center justify-between">
          <span className="font-mono text-slate-400">Code Studio ({language})</span>
          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
            Built-in Editor Ready
          </span>
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 w-full bg-[#080a0f] text-slate-100 p-4 rounded-lg font-mono text-xs border border-surface-border focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
          placeholder="// Write your solution code here..."
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[350px] bg-[#0d1017] rounded-xl overflow-hidden border border-surface-border relative">
      <Editor
        height="100%"
        language={language === "c++" ? "cpp" : language}
        value={value}
        onChange={onChange}
        theme={theme}
        onMount={() => setEditorLoaded(true)}
        loading={
          <div className="h-full w-full flex flex-col p-4 bg-[#0d1017] text-slate-300 font-mono text-xs">
            <div className="text-slate-500 mb-2 text-[11px] font-sans flex items-center justify-between">
              <span>Code Studio ({language})</span>
              <span className="text-amber-400">Interactive Fallback Active</span>
            </div>
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 w-full bg-[#080a0f] text-slate-100 p-4 rounded-lg font-mono text-xs border border-surface-border focus:outline-none focus:border-nexus-purple resize-none"
              placeholder="// Write your solution code here..."
            />
          </div>
        }
        options={{
          fontSize: 14,
          fontFamily: "'JetBrains Mono', monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          cursorBlinking: "smooth",
          padding: { top: 16, bottom: 16 },
          smoothScrolling: true,
          lineNumbersMinChars: 3,
        }}
      />
    </div>
  );
}
