import Link from "next/link";
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen text-white">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-6xl font-bold text-primary mb-3">404</h1>
        <h2 className="text-2xl font-semibold mb-2">Page not found</h2>
        <p className="text-gray-400 max-w-md mb-8">
          The page or problem you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="flex gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold transition"
          >
            Go Home
          </Link>
          <Link
            href="/problems"
            className="px-5 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-white font-semibold transition"
          >
            Browse Problems
          </Link>
        </div>
      </main>
    </div>
  );
}
