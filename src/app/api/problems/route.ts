import crypto from "crypto";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function isAuthorizedAdmin(request: Request): { ok: boolean; status?: number; error?: string } {
  const configured = process.env.ADMIN_SECRET;
  if (!configured) {
    return {
      ok: false,
      status: 503,
      error: "Admin problem creation is disabled (ADMIN_SECRET is not configured).",
    };
  }

  const provided = request.headers.get("x-admin-secret") ?? "";
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 403, error: "Invalid admin secret." };
  }

  return { ok: true };
}

export async function POST(request: Request) {
  try {
    const authCheck = isAuthorizedAdmin(request);
    if (!authCheck.ok) {
      return NextResponse.json(
        { error: authCheck.error },
        { status: authCheck.status ?? 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      difficulty,
      testCases,
      defaultCodeCpp,
      harnessCpp,
      defaultCodeJava,
      harnessJava,
      defaultCodeC,
      harnessC,
    } = body;

    if (!title || !description || !difficulty || !Array.isArray(testCases) || testCases.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newProblem = await prisma.problem.create({
      data: {
        title: String(title).trim(),
        description: String(description),
        difficulty: String(difficulty).toLowerCase(),
        defaultCodeCpp: String(defaultCodeCpp ?? ""),
        harnessCpp: String(harnessCpp ?? ""),
        defaultCodeJava: String(defaultCodeJava ?? ""),
        harnessJava: String(harnessJava ?? ""),
        defaultCodeC: String(defaultCodeC ?? ""),
        harnessC: String(harnessC ?? ""),
        testCases: {
          create: testCases.map((tc: { input: string; output: string }) => ({
            input: String(tc.input ?? ""),
            output: String(tc.output ?? ""),
          })),
        },
      },
      include: {
        testCases: true,
      },
    });

    return NextResponse.json(newProblem, { status: 201 });
  } catch (error) {
    console.error("[PROBLEMS_POST]", error);
    return NextResponse.json(
      { error: "Failed to create problem" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const problems = await prisma.problem.findMany({
      select: { id: true, title: true, difficulty: true },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(problems);
  } catch (error) {
    console.error("[PROBLEMS_GET]", error);
    return NextResponse.json(
      { error: "Failed to load problems" },
      { status: 500 }
    );
  }
}
