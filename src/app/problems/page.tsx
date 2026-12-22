import Header from "@/components/Header";
import ProblemSolvedBadge from "@/components/ProblemSolvedBadge";
import Link from "next/link";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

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

export default async function ProblemsPage() {
  let problems: { id: string; title: string; difficulty: string }[] = [];
  let dbError = false;

  try {
    problems = await prisma.problem.findMany({
      select: {
        id: true,
        title: true,
        difficulty: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  } catch (error) {
    console.error("[PROBLEMS_PAGE] Failed to load problems:", error);
    dbError = true;
  }

  return (
    <div className="flex flex-col min-h-screen text-white">
      <Header />
      <main className="flex-grow flex items-start justify-center pt-16 pb-16 px-4">
        <div className="w-full max-w-4xl bg-black/40 backdrop-blur-md border border-white/15 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-6 py-6 border-b border-white/10 bg-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h1 className="text-3xl font-bold">Coding Problems</h1>
            <span className="text-sm text-gray-400">
              {problems.length} {problems.length === 1 ? "problem" : "problems"} • C, C++, Java
            </span>
          </div>

          {dbError ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-red-300 font-medium">
                Could not connect to the database.
              </p>
              <p className="text-sm text-gray-400">
                Verify your <code className="text-gray-200">DATABASE_URL</code> and{" "}
                <code className="text-gray-200">DIRECT_URL</code> environment variables and make sure PostgreSQL is running.
              </p>
            </div>
          ) : problems.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              No problems found yet.
            </div>
          ) : (
            <ul>
              {problems.map((problem, index) => (
                <li
                  key={problem.id}
                  className="border-b border-white/10 last:border-b-0"
                >
                  <Link href={`/problems/${problem.id}`} className="block group">
                    <div className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-white/5 transition-colors duration-200">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-medium text-base sm:text-lg text-gray-200 group-hover:text-white transition-colors truncate">
                          {index + 1}. {problem.title}
                        </span>
                        <ProblemSolvedBadge problemId={problem.id} />
                      </div>

                      <span
                        className={`shrink-0 px-3 py-1 text-xs font-semibold rounded-full uppercase tracking-wide ${getDifficultyColor(
                          problem.difficulty
                        )}`}
                      >
                        {problem.difficulty}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
