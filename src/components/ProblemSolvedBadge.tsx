"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export const SOLVED_STORAGE_KEY = "rtc_solved_problems_v1";

export function markProblemSolved(problemId: string) {
  try {
    const raw = localStorage.getItem(SOLVED_STORAGE_KEY);
    const parsed: string[] = raw ? JSON.parse(raw) : [];
    if (!parsed.includes(problemId)) {
      parsed.push(problemId);
      localStorage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch {
    // Ignore storage errors
  }
}

export function useIsProblemSolved(problemId: string): boolean {
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SOLVED_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.includes(problemId)) {
        setSolved(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [problemId]);

  return solved;
}

export default function ProblemSolvedBadge({ problemId }: { problemId: string }) {
  const solved = useIsProblemSolved(problemId);
  if (!solved) return null;

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-700/70">
      <CheckCircle2 className="w-3.5 h-3.5" />
      Solved
    </span>
  );
}
