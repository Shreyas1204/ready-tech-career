import Header from "@/components/Header";
import ProblemDisplay from "@/components/ProblemDisplay";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const problem = await prisma.problem.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      difficulty: true,
      testCases: {
        select: { input: true, output: true },
      },
      defaultCodeJava: true,
      defaultCodeC: true,
      defaultCodeCpp: true,
    },
  });

  if (!problem) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen text-white">
      <Header />
      <ProblemDisplay problem={problem} />
    </div>
  );
}
