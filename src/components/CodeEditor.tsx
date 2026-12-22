"use client";

import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import toast, { Toaster } from "react-hot-toast";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { markProblemSolved } from "./ProblemSolvedBadge";

type Language = "java" | "c" | "cpp";

type ProblemForEditor = {
  id: string;
  defaultCodeJava: string;
  defaultCodeC: string;
  defaultCodeCpp: string;
};

type TestCaseResult = {
  index: number;
  input: string;
  expected: string;
  actual: string;
  stderr: string;
  passed: boolean;
  status: string;
  timeMs: number;
};

type ExecutionResponse = {
  status: string;
  compileError?: string | null;
  passedCount: number;
  totalCount: number;
  totalTimeMs: number;
  results: TestCaseResult[];
};

interface CodeEditorProps {
  problem: ProblemForEditor;
}

export default function CodeEditor({ problem }: CodeEditorProps) {
  const [language, setLanguage] = useState<Language>("java");
  const [code, setCode] = useState(problem.defaultCodeJava);
  const [isRunning, setIsRunning] = useState(false);
  const [execution, setExecution] = useState<ExecutionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeCase, setActiveCase] = useState(0);

  const getDefaultCode = (lang: Language) => {
    if (lang === "java") return problem.defaultCodeJava;
    if (lang === "c") return problem.defaultCodeC;
    return problem.defaultCodeCpp;
  };

  useEffect(() => {
    setCode(getDefaultCode(language));
    setExecution(null);
    setErrorMessage(null);
    setActiveCase(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, problem.id]);

  const handleReset = () => {
    setCode(getDefaultCode(language));
    setExecution(null);
    setErrorMessage(null);
    setActiveCase(0);
  };

  const handleSubmit = async () => {
    setIsRunning(true);
    setErrorMessage(null);
    setExecution(null);
    setActiveCase(0);

    try {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, problemId: problem.id }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || data.status || "Failed to run code.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      const result = data as ExecutionResponse;
      setExecution(result);

      if (result.status === "Accepted") {
        markProblemSolved(problem.id);
        toast.success(`Accepted (${result.passedCount}/${result.totalCount} tests passed)`);
      } else {
        const firstFailed = result.results?.findIndex((r) => !r.passed) ?? -1;
        if (firstFailed >= 0) setActiveCase(firstFailed);
        toast.error(result.status);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Network error.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsRunning(false);
    }
  };

  const selectedCase = execution?.results?.[activeCase];

  return (
    <div className="flex flex-col h-full gap-3">
      <Toaster position="top-center" />

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 bg-black/35 border border-white/15 rounded-xl px-3 py-2">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
          disabled={isRunning}
          className="px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="java">Java</option>
          <option value="c">C</option>
          <option value="cpp">C++</option>
        </select>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg transition disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition disabled:opacity-60"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Submit
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-[280px] border border-white/20 rounded-xl overflow-hidden bg-[#1e1e1e]">
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value ?? "")}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>

      {/* Output / Test Results Panel */}
      <div className="h-[220px] shrink-0 bg-black/45 border border-white/20 rounded-xl p-4 overflow-y-auto text-sm">
        {!isRunning && !errorMessage && !execution && (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center">
            <p className="font-medium text-gray-300">Ready to run</p>
            <p className="text-xs mt-1">
              Click <span className="text-primary font-semibold">Submit</span> to execute your code inside an isolated Docker container.
            </p>
          </div>
        )}

        {isRunning && (
          <div className="h-full flex items-center justify-center gap-2 text-gray-300">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            Compiling and running test cases in Docker...
          </div>
        )}

        {errorMessage && (
          <div className="flex items-start gap-2.5 text-red-300 bg-red-950/50 border border-red-800/60 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <pre className="whitespace-pre-wrap break-words font-mono text-xs">
              {errorMessage}
            </pre>
          </div>
        )}

        {execution && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {execution.status === "Accepted" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
                <span
                  className={`font-bold ${
                    execution.status === "Accepted"
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {execution.status}
                </span>
                <span className="text-xs text-gray-400">
                  ({execution.passedCount}/{execution.totalCount} passed)
                </span>
              </div>

              <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-3.5 h-3.5" />
                {execution.totalTimeMs} ms
              </span>
            </div>

            {execution.compileError && (
              <pre className="whitespace-pre-wrap break-words font-mono text-xs text-red-300 bg-red-950/50 border border-red-800/60 rounded-lg p-3">
                {execution.compileError}
              </pre>
            )}

            {execution.results.length > 0 && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {execution.results.map((tc, i) => (
                    <button
                      key={tc.index}
                      type="button"
                      onClick={() => setActiveCase(i)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                        activeCase === i
                          ? "border-white/50 bg-white/15 text-white"
                          : tc.passed
                          ? "border-emerald-800/70 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/40"
                          : "border-red-800/70 bg-red-950/40 text-red-300 hover:bg-red-900/40"
                      }`}
                    >
                      Case {i + 1} {tc.passed ? "✓" : "✗"}
                    </button>
                  ))}
                </div>

                {selectedCase && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-white/5 rounded-lg p-2.5 border border-white/10">
                      <span className="text-gray-400 block mb-1">Input</span>
                      <pre className="text-gray-100 whitespace-pre-wrap break-words">
                        {selectedCase.input || "(empty)"}
                      </pre>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5 border border-white/10">
                      <span className="text-gray-400 block mb-1">
                        Expected Output
                      </span>
                      <pre className="text-emerald-300 whitespace-pre-wrap break-words">
                        {selectedCase.expected}
                      </pre>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5 border border-white/10 sm:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-gray-400">Your Output</span>
                        <span className="text-gray-500">
                          {selectedCase.timeMs} ms
                        </span>
                      </div>
                      <pre
                        className={`whitespace-pre-wrap break-words ${
                          selectedCase.passed
                            ? "text-emerald-300"
                            : "text-red-300"
                        }`}
                      >
                        {selectedCase.actual || "(no output)"}
                      </pre>
                    </div>
                    {selectedCase.stderr && (
                      <div className="bg-red-950/40 rounded-lg p-2.5 border border-red-800/50 sm:col-span-2">
                        <span className="text-red-300 block mb-1">Stderr</span>
                        <pre className="text-red-200 whitespace-pre-wrap break-words">
                          {selectedCase.stderr}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
