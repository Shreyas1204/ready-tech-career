"use client";

import ReactMarkdown from "react-markdown";
import CodeEditor from "./CodeEditor";
import ProblemSolvedBadge from "./ProblemSolvedBadge";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type TestCase = {
  input: string;
  output: string;
};

type ProblemDetails = {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  testCases: TestCase[];
  defaultCodeJava: string;
  defaultCodeC: string;
  defaultCodeCpp: string;
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "bg-green-900/70 text-green-300 border border-green-700";
    case "medium":
      return "bg-yellow-900/70 text-yellow-300 border border-yellow-700";
    case "hard":
      return "bg-red-900/70 text-red-300 border border-red-700";
    default:
      return "bg-gray-700 text-gray-300 border border-gray-600";
  }
};

export default function ProblemDisplay({ problem }: { problem: ProblemDetails }) {
  const sampleCases = problem.testCases.slice(0, 2);

  return (
    <main className="flex justify-center px-4 py-6">
      <div className="flex flex-col lg:flex-row w-full max-w-7xl gap-6">
        {/* Left Panel: Problem Description */}
        <div className="bg-black/35 backdrop-blur-sm border border-white/20 rounded-2xl p-6 overflow-y-auto lg:w-[45%] lg:h-[calc(100vh-120px)]">
          <Link
            href="/problems"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Problems
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <h1 className="text-2xl font-bold">{problem.title}</h1>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-full uppercase tracking-wide ${getDifficultyColor(
                problem.difficulty
              )}`}
            >
              {problem.difficulty}
            </span>
            <ProblemSolvedBadge problemId={problem.id} />
          </div>

          <div className="prose prose-invert max-w-none text-gray-200">
            <ReactMarkdown>{problem.description}</ReactMarkdown>
          </div>

          {sampleCases.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
                Sample Test Cases
              </h2>
              {sampleCases.map((tc, index) => (
                <div
                  key={index}
                  className="rounded-xl bg-black/40 border border-white/10 p-4 space-y-2 text-xs font-mono"
                >
                  <div>
                    <span className="text-gray-400 block mb-1">
                      Example {index + 1} Input:
                    </span>
                    <pre className="text-gray-100 whitespace-pre-wrap break-words bg-white/5 p-2 rounded-lg">
                      {tc.input || "(empty)"}
                    </pre>
                  </div>
                  <div>
                    <span className="text-gray-400 block mb-1">
                      Expected Output:
                    </span>
                    <pre className="text-emerald-300 whitespace-pre-wrap break-words bg-white/5 p-2 rounded-lg">
                      {tc.output}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel: Code Editor & Output */}
        <div className="flex-1 min-h-[600px] lg:h-[calc(100vh-120px)]">
          <CodeEditor problem={problem} />
        </div>
      </div>
    </main>
  );
}
