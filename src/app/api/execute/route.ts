import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type Language = "c" | "cpp" | "java";
const ALLOWED_LANGUAGES = new Set<Language>(["c", "cpp", "java"]);
const MAX_CODE_BYTES = 32 * 1024;

export async function POST(request: Request) {
  try {
    // 1. Per-IP rate limit (public showcase — no login)
    const ip = getClientIp(request);
    const limit = checkRateLimit(`execute:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many submissions. Please wait ${limit.retryAfterSec}s.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const { code, language, problemId } = body as {
      code?: unknown;
      language?: unknown;
      problemId?: unknown;
    };

    if (typeof problemId !== "string" || !problemId.trim()) {
      return NextResponse.json({ error: "Problem ID is required." }, { status: 400 });
    }
    if (typeof language !== "string" || !ALLOWED_LANGUAGES.has(language as Language)) {
      return NextResponse.json(
        { error: "Unsupported language. Choose C, C++, or Java." },
        { status: 400 }
      );
    }
    if (typeof code !== "string" || !code.trim()) {
      return NextResponse.json(
        { error: "Please write some code before submitting." },
        { status: 400 }
      );
    }
    if (Buffer.byteLength(code, "utf8") > MAX_CODE_BYTES) {
      return NextResponse.json(
        { error: "Code exceeds maximum allowed size (32 KB)." },
        { status: 400 }
      );
    }

    const lang = language as Language;

    // 2. Fetch problem & test cases from PostgreSQL
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: {
        testCases: {
          select: { input: true, output: true },
        },
      },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    if (problem.testCases.length === 0) {
      return NextResponse.json(
        { error: "This problem has no test cases configured yet." },
        { status: 400 }
      );
    }

    let defaultCode = "";
    let harness = "";
    switch (lang) {
      case "java":
        defaultCode = problem.defaultCodeJava ?? "";
        harness = problem.harnessJava ?? "";
        break;
      case "c":
        defaultCode = problem.defaultCodeC ?? "";
        harness = problem.harnessC ?? "";
        break;
      case "cpp":
        defaultCode = problem.defaultCodeCpp ?? "";
        harness = problem.harnessCpp ?? "";
        break;
    }

    if (defaultCode.trim() && code.trim() === defaultCode.trim()) {
      return NextResponse.json(
        { error: "Please modify the starter template before submitting." },
        { status: 400 }
      );
    }

    // 3. Forward execution to standalone Docker runner VPS
    const runnerUrl = process.env.CODE_RUNNER_URL?.replace(/\/+$/, "");
    const runnerSecret = process.env.CODE_RUNNER_SECRET;

    if (!runnerUrl || !runnerSecret) {
      return NextResponse.json(
        {
          error:
            "Docker code runner is not configured yet. Set CODE_RUNNER_URL and CODE_RUNNER_SECRET in your environment variables.",
        },
        { status: 503 }
      );
    }

    const runnerRes = await fetch(`${runnerUrl}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${runnerSecret}`,
      },
      body: JSON.stringify({
        language: lang,
        code,
        harness,
        testCases: problem.testCases,
      }),
      signal: AbortSignal.timeout(25_000),
    });

    const data = await runnerRes.json().catch(() => ({}));
    if (!runnerRes.ok) {
      return NextResponse.json(
        { error: data.error || "Code runner failed to execute submission." },
        { status: runnerRes.status >= 400 && runnerRes.status < 600 ? runnerRes.status : 502 }
      );
    }

    // 4. Best-effort anonymous submission log (never fail the user's result on DB write)
    prisma.submission
      .create({
        data: {
          userId: "guest",
          problemId,
          code,
          language: lang,
          status: String(data.status ?? "Unknown"),
        },
      })
      .catch((err: unknown) => {
        console.error("[EXECUTE_POST] Submission log skipped:", err);
      });

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json(
        { error: "Code runner timed out. Please try again." },
        { status: 504 }
      );
    }
    console.error("[EXECUTE_POST] Error:", error);
    return NextResponse.json(
      { error: "Failed to execute code. Please try again." },
      { status: 500 }
    );
  }
}
