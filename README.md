# ReadyTechCareer

An open-access developer showcase platform — **no login required**.

## Features
- **Coding Problems (C, C++, Java)** — Monaco editor with live Docker-sandboxed execution (no Judge0 API), per-test-case output panel, and local solved badges.
- **Interactive DSA Visualizers** — Bubble Sort, Selection Sort, Linked List, BST, AVL Tree, and Red-Black Tree.
- **Career Roadmaps** — Interactive learning paths with progress saved locally in `localStorage`.
- **Temporary AI Coding Mentor** — Powered by Gemini (`gemini-2.5-flash`) with **no database**. Available both as a compact floating robot widget (bottom-right) across every page and as a full-page chat at `/chat`.

## Architecture (Split Live Deployment)

```text
User Browser ──▶ Vercel (Next.js App)
                    ├── PostgreSQL (Prisma) — Problems, TestCases, anonymous Submissions
                    ├── Gemini API — Temporary AI Chat (no DB)
                    └── Docker Runner VPS (code-runner/) — Isolated C / C++ / Java execution
```

## Local Development

1. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `DIRECT_URL`, and `GOOGLE_GEMINI_API_KEY` (plus `CODE_RUNNER_URL` / `CODE_RUNNER_SECRET` once your Docker runner is up).
2. Install dependencies and generate Prisma client:
   ```bash
   npm install
   npx prisma generate
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```

## Deploying Live

### 1. Deploy the Docker Code Runner on a VPS
See [`code-runner/README.md`](./code-runner/README.md) for full instructions:
- Build `rtc-runner:latest` from `code-runner/runner.Dockerfile`
- Run `docker compose up -d --build` inside `code-runner/`
- Expose port `8080` over HTTPS with Caddy

### 2. Deploy the Next.js App on Vercel
1. Push this repo to GitHub and import it into Vercel.
2. Add the environment variables from `.env.example` (`DATABASE_URL`, `DIRECT_URL`, `GOOGLE_GEMINI_API_KEY`, `CODE_RUNNER_URL`, `CODE_RUNNER_SECRET`, and optionally `ADMIN_SECRET`).
3. Deploy! (`postinstall` and `build` automatically run `prisma generate` using the standard `@prisma/client` package with `rhel-openssl-3.0.x` binary target.)
