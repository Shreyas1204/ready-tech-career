"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center text-white">
      <h1 className="text-3xl font-bold mb-2">Something went wrong</h1>
      <p className="text-gray-400 max-w-md mb-6">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover font-semibold transition"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 font-semibold transition"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
