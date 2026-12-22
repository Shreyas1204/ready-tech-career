"use strict";

const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const PORT = Number(process.env.PORT || 8080);
const SECRET = process.env.CODE_RUNNER_SECRET || "";
const RUNNER_IMAGE = process.env.RUNNER_IMAGE || "rtc-runner:latest";
const MAX_CODE_BYTES = 32 * 1024;
const MAX_TEST_CASES = 20;
const MAX_BODY_BYTES = 256 * 1024;
const MAX_CONCURRENT_JOBS = Number(process.env.MAX_CONCURRENT_JOBS || 4);
const PER_TEST_TIMEOUT_SEC = Number(process.env.PER_TEST_TIMEOUT_SEC || 2);
const HOST_JOB_TIMEOUT_MS = Number(process.env.HOST_JOB_TIMEOUT_MS || 20000);
const ALLOWED_LANGUAGES = new Set(["c", "cpp", "java"]);

let activeJobs = 0;

if (!SECRET) {
  console.warn(
    "[code-runner] WARNING: CODE_RUNNER_SECRET is not set. All /execute requests will be rejected."
  );
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function isAuthorized(req) {
  if (!SECRET) return false;
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return false;
  const token = auth.slice(7);
  const a = Buffer.from(token);
  const b = Buffer.from(SECRET);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Request body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function normalizeOutput(text) {
  return String(text || "").replace(/\r\n/g, "\n").trim();
}

function sanitizeJavaCode(code) {
  // When placed inside Main.java, only class Main may be declared `public`.
  return code.replace(/\bpublic\s+class\s+(?!Main\b)([A-Za-z_]\w*)/g, "class $1");
}

function assembleSource(language, userCode, harness) {
  const cleanHarness = String(harness || "").trim();
  const cleanCode =
    language === "java" ? sanitizeJavaCode(String(userCode || "")) : String(userCode || "");

  if (!cleanHarness) {
    return cleanCode;
  }

  const placeholders = ["// USER_CODE", "/* USER_CODE */", "{{USER_CODE}}"];
  for (const marker of placeholders) {
    if (cleanHarness.includes(marker)) {
      return cleanHarness.replace(marker, cleanCode);
    }
  }

  // Fallback: place user code above the harness
  if (language === "java") {
    // Hoist import statements from the harness so Java compiles cleanly
    const importRegex = /^\s*import\s+[\w.*]+;\s*$/gm;
    const harnessImports = cleanHarness.match(importRegex) || [];
    const harnessBody = cleanHarness.replace(importRegex, "").trim();
    const userImports = cleanCode.match(importRegex) || [];
    const userBody = cleanCode.replace(importRegex, "").trim();
    const uniqueImports = Array.from(new Set([...harnessImports, ...userImports]));
    return `${uniqueImports.join("\n")}\n\n${userBody}\n\n${harnessBody}\n`;
  }

  return `${cleanCode}\n\n${cleanHarness}\n`;
}

function runDockerJob({ language, source, testCases }) {
  return new Promise((resolve, reject) => {
    const jobId = crypto.randomUUID();
    const jobDir = path.join(os.tmpdir(), `rtc-run-${jobId}`);
    const containerName = `rtc-exec-${jobId}`;
    const filename =
      language === "java" ? "Main.java" : language === "cpp" ? "main.cpp" : "main.c";

    fs.mkdirSync(jobDir, { recursive: true, mode: 0o755 });
    fs.writeFileSync(path.join(jobDir, filename), source, { encoding: "utf8", mode: 0o644 });

    testCases.forEach((tc, idx) => {
      fs.writeFileSync(
        path.join(jobDir, `in_${idx}`),
        String(tc.input ?? ""),
        { encoding: "utf8", mode: 0o644 }
      );
    });

    const args = [
      "run",
      "--rm",
      "--name",
      containerName,
      "--network",
      "none",
      "--memory",
      language === "java" ? "256m" : "128m",
      "--memory-swap",
      language === "java" ? "256m" : "128m",
      "--cpus",
      "0.5",
      "--pids-limit",
      "64",
      "--read-only",
      "--tmpfs",
      "/tmp:rw,size=32m,exec,mode=1777",
      "--cap-drop",
      "ALL",
      "--security-opt",
      "no-new-privileges",
      "--user",
      "10001:10001",
      "-e",
      `RTC_LANG=${language}`,
      "-e",
      `RTC_COUNT=${testCases.length}`,
      "-e",
      `RTC_TIMEOUT=${PER_TEST_TIMEOUT_SEC}`,
      "-v",
      `${jobDir}:/src:ro`,
      RUNNER_IMAGE,
      "/usr/local/bin/rtc-exec.sh",
    ];

    const startWall = Date.now();
    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const child = spawn("docker", args, { stdio: ["ignore", "pipe", "pipe"] });

    const killTimer = setTimeout(() => {
      timedOut = true;
      const killer = spawn("docker", ["kill", containerName], { stdio: "ignore" });
      killer.on("error", () => {});
      child.kill("SIGKILL");
    }, HOST_JOB_TIMEOUT_MS);

    child.stdout.on("data", (chunk) => {
      if (stdout.length < 512 * 1024) stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      if (stderr.length < 64 * 1024) stderr += chunk.toString("utf8");
    });

    const cleanup = () => {
      clearTimeout(killTimer);
      try {
        fs.rmSync(jobDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup failure
      }
    };

    child.on("error", (err) => {
      cleanup();
      reject(new Error(`Failed to invoke Docker: ${err.message}`));
    });

    child.on("close", (exitCode) => {
      cleanup();
      const totalTimeMs = Date.now() - startWall;

      if (timedOut) {
        resolve({
          status: "Time Limit Exceeded",
          compileError: null,
          passedCount: 0,
          totalCount: testCases.length,
          totalTimeMs,
          results: [],
        });
        return;
      }

      if (stdout.includes("___RTC_COMPILE_ERROR___")) {
        const compileErr = stdout
          .split("___RTC_COMPILE_ERROR___")[1]
          .trim();
        resolve({
          status: "Compilation Error",
          compileError: compileErr || stderr.trim() || "Compilation failed.",
          passedCount: 0,
          totalCount: testCases.length,
          totalTimeMs,
          results: [],
        });
        return;
      }

      const lines = stdout.split(/\r?\n/);
      const results = [];
      let passedCount = 0;
      let overallStatus = "Accepted";

      for (const line of lines) {
        if (!line.startsWith("___RTC_CASE___:")) continue;
        const parts = line.split(":");
        const idx = Number(parts[1]);
        const rc = Number(parts[2]);
        const timeMs = Number(parts[3]);
        const actualRaw = Buffer.from(parts[4] || "", "base64").toString("utf8");
        const errRaw = Buffer.from(parts[5] || "", "base64").toString("utf8");
        const tc = testCases[idx] || { input: "", output: "" };

        const expected = normalizeOutput(tc.output);
        const actual = normalizeOutput(actualRaw);

        let caseStatus = "Accepted";
        let passed = false;

        if (rc === 124) {
          caseStatus = "Time Limit Exceeded";
        } else if (rc !== 0) {
          caseStatus = "Runtime Error";
        } else if (actual === expected) {
          caseStatus = "Accepted";
          passed = true;
          passedCount += 1;
        } else {
          caseStatus = "Wrong Answer";
        }

        if (!passed && overallStatus === "Accepted") {
          overallStatus = caseStatus;
        }

        results.push({
          index: idx,
          input: String(tc.input ?? ""),
          expected,
          actual,
          stderr: errRaw.trim(),
          passed,
          status: caseStatus,
          timeMs,
        });
      }

      if (results.length === 0) {
        resolve({
          status: "Runtime Error",
          compileError:
            stderr.trim() ||
            `Execution failed unexpectedly (exit code ${exitCode}).`,
          passedCount: 0,
          totalCount: testCases.length,
          totalTimeMs,
          results: [],
        });
        return;
      }

      resolve({
        status: overallStatus,
        compileError: null,
        passedCount,
        totalCount: testCases.length,
        totalTimeMs,
        results,
      });
    });
  });
}

function checkDockerAvailable() {
  return new Promise((resolve) => {
    const child = spawn("docker", ["info", "--format", "{{.ServerVersion}}"], {
      stdio: ["ignore", "pipe", "ignore"],
    });
    let out = "";
    child.stdout.on("data", (c) => (out += c.toString("utf8")));
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0 && out.trim().length > 0));
  });
}

const server = http.createServer(async (req, res) => {
  const url = (req.url || "/").split("?")[0];

  if (req.method === "GET" && url === "/health") {
    const dockerAvailable = await checkDockerAvailable();
    sendJson(res, dockerAvailable ? 200 : 503, {
      ok: dockerAvailable,
      dockerAvailable,
      runnerImage: RUNNER_IMAGE,
      activeJobs,
      maxConcurrentJobs: MAX_CONCURRENT_JOBS,
    });
    return;
  }

  if (req.method === "POST" && url === "/execute") {
    if (!isAuthorized(req)) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    if (activeJobs >= MAX_CONCURRENT_JOBS) {
      sendJson(res, 429, {
        error: "Runner is busy. Please try again in a few seconds.",
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, 400, { error: err.message });
      return;
    }

    const { language, code, harness = "", testCases } = body || {};

    if (!ALLOWED_LANGUAGES.has(language)) {
      sendJson(res, 400, { error: "Unsupported language. Use c, cpp, or java." });
      return;
    }

    if (typeof code !== "string" || code.trim().length === 0) {
      sendJson(res, 400, { error: "Code is required." });
      return;
    }

    if (Buffer.byteLength(code, "utf8") > MAX_CODE_BYTES) {
      sendJson(res, 400, { error: "Code exceeds 32 KB limit." });
      return;
    }

    if (!Array.isArray(testCases) || testCases.length === 0) {
      sendJson(res, 400, { error: "At least one test case is required." });
      return;
    }

    if (testCases.length > MAX_TEST_CASES) {
      sendJson(res, 400, {
        error: `Too many test cases (max ${MAX_TEST_CASES}).`,
      });
      return;
    }

    activeJobs += 1;
    try {
      const source = assembleSource(language, code, harness);
      const outcome = await runDockerJob({ language, source, testCases });
      sendJson(res, 200, outcome);
    } catch (err) {
      console.error("[code-runner] Execution error:", err);
      sendJson(res, 500, { error: err.message || "Execution failed" });
    } finally {
      activeJobs -= 1;
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[code-runner] Listening on :${PORT} (image=${RUNNER_IMAGE}, maxJobs=${MAX_CONCURRENT_JOBS})`
  );
});
