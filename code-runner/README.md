# ReadyTechCareer — Docker Code Runner VPS Service

Standalone, zero-dependency Node.js microservice that compiles and runs **C, C++, and Java** submissions inside hardened, ephemeral Docker containers (`--network none`, `--read-only`, CPU/RAM/PID caps, non-root user, strict timeouts).

Designed to pair with the Next.js frontend deployed on **Vercel**.

## 1. Build & Start on Your VPS (Ubuntu / Debian)

```bash
# Install Docker if not already installed
curl -fsSL https://get.docker.com | sh

# Copy this folder to your VPS, then:
cd code-runner
cp .env.example .env
# Generate a secret and paste it into .env as CODE_RUNNER_SECRET
openssl rand -hex 32

# 1. Build the sandboxed execution image (contains gcc, g++, OpenJDK 17)
docker build -f runner.Dockerfile -t rtc-runner:latest .

# 2. Start the runner API service
docker compose up -d --build

# 3. Verify health
curl http://127.0.0.1:8080/health
```

## 2. Expose Over HTTPS (Recommended: Caddy)

Never expose port `8080` directly over plain HTTP. Point a subdomain (e.g. `runner.yourdomain.com`) to your VPS IP, install Caddy, and add to `/etc/caddy/Caddyfile`:

```caddy
runner.yourdomain.com {
    reverse_proxy 127.0.0.1:8080
}
```

Then reload:
```bash
sudo systemctl reload caddy
```

## 3. Connect Vercel

Add these environment variables in your Vercel Project Settings:

```env
CODE_RUNNER_URL=https://runner.yourdomain.com
CODE_RUNNER_SECRET=<exact same secret from VPS .env>
```

Redeploy Vercel — coding submissions will now execute live inside isolated Docker containers on your VPS!

## 4. Security Notes

- Every job spawns a fresh container with `--network none`, `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges`, `--pids-limit 64`, `--memory`, `--cpus 0.5`, and non-root UID `10001`.
- Requests require `Authorization: Bearer <CODE_RUNNER_SECRET>` (checked with `crypto.timingSafeEqual`).
- Do **not** expose `CODE_RUNNER_SECRET` in any `NEXT_PUBLIC_*` variable.
- Keep `code-runner/.env` out of Git.
