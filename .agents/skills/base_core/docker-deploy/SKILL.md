---
name: docker-deploy
description: Build, containerize, and deploy this Nuxt 4 app with a multi-stage Node Alpine Docker image that runs the Nitro output, including runtime environment handling, health checks, and a production checklist. Use when the user asks to write a Dockerfile, build or fix a container image, deploy to a server, or debug a container that fails or behaves differently from local. Do not use for local development setup or for Nuxt build errors unrelated to containers (use debug-nuxt).
---

# Docker Deploy

Nuxt builds to a self-contained Nitro server at `.output/server/index.mjs`. The runtime image needs only `.output/` — not source, not dev dependencies.

**Note:** no `Dockerfile` or `.dockerignore` exists in this repository yet, and Docker support was not in scope when the agent rules were created. Confirm before adding files, and keep `.dockerignore` in step with `.gitignore`.

## 1. Prerequisites

- pnpm is canonical (see [AGENTS.md](file:///c:/MagandaTeam-Project/chatAI/AGENTS.md)). `package-lock.json` should be replaced by `pnpm-lock.yaml` before building, or the Dockerfile must be written for whichever lockfile actually exists. Decide this first — the install step depends on it.
- `package.json` must have a `build` script. It does (`nuxt build`).
- If Prisma is in use, the client must be generated at build time against the target platform. Alpine is musl, not glibc — set the correct binary target and generate inside the image, never copy a host-built client.
- Never bake `.env` into the image.

## 2. Multi-stage Dockerfile

```dockerfile
# --- build ---
FROM node:22-alpine AS build
WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# --- runtime ---
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

COPY --from=build /app/.output ./.output

EXPOSE 3000
USER node

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", ".output/server/index.mjs"]
```

Adjust the Node version to match the version used in development. Keep the image tag pinned to a major version.

Notes:

- `--frozen-lockfile` makes the build fail on lockfile drift instead of silently resolving new versions. It also prevents accidental dependency upgrades reaching production.
- Only `.output/` is copied. Source and `node_modules` stay out of the runtime image, which keeps it small and removes dev tooling from the attack surface.
- `corepack enable` provides pnpm without a separate global install. Pin the version with a `packageManager` field in `package.json` if reproducibility matters.
- If Prisma is used, the runtime stage needs the generated engine, and `prisma generate` must run in the build stage. Verify the engine binary matches Alpine/musl.
- `USER node` runs as non-root. Create and `chown` the app directory if the process needs to write anywhere.

## 3. .dockerignore

Exclude everything the build does not need, or `COPY . .` will pull in the wrong artifacts and can drag secrets into the image.

```
node_modules
.nuxt
.output
.nitro
.data
.cache
dist
.git
.env
.env.*
!.env.example
*.log
.agents
AGENTS.md
README.md
```

`.env` must be listed. Copying a local `.env` into a build stage is the most common way secrets end up inside an image layer.

## 4. Environment variables

- Configuration is injected at **runtime**, never baked at build time.
- Pass with `--env-file .env.production`, a secrets manager, or the orchestrator's environment configuration.
- Do not `COPY .env`. Do not set secrets via `ARG` or `ENV` in the Dockerfile — both persist in the image history.
- Required for the current stack, once configured:
  - `NUXT_SESSION_PASSWORD` — 32+ characters; without it, sessions are not secure.
  - `DATABASE_URL` — if Prisma is used.
  - `HOST=0.0.0.0` and `PORT=3000` — required so the server is reachable from outside the container.
- Anything needed by the **build** (nothing sensitive) can be a build arg. Anything needed by the **server** must be a runtime env var, and must be declared in `runtimeConfig` in [nuxt.config.ts](file:///c:/MagandaTeam-Project/chatAI/nuxt.config.ts) or Nitro will not see it.

## 5. Build and run

```bash
docker build -t chatai:latest .
docker run --rm -p 3000:3000 --env-file .env.production chatai:latest
```

Verify the container serves the app, then confirm the health check reports healthy:

```bash
docker inspect --format='{{json .State.Health.Status}}' <container-id>
docker logs <container-id>
```

## 6. Deploy

- Tag images with an immutable reference (commit SHA or version), not only `latest`. `latest` makes rollback ambiguous.
- Push to the registry, then pull on the host. Do not build on the production host.
- Apply database migrations as a separate step before the new image starts serving — `prisma migrate deploy`, never `migrate dev` and never `db push`. With multiple replicas, run migrations once, not per container.
- Roll out and confirm health before removing the previous version. Keep the previous image available for rollback.
- Terminate TLS at the reverse proxy or load balancer; forward to port 3000.

## 7. Running behind a proxy

- Ensure forwarded headers are trusted and the correct client IP reaches the app; get this wrong and rate limiting and audit logs record the proxy's address.
- Set the app's public URL so absolute links and OAuth redirects are correct.
- Compress and cache at the proxy layer rather than in the container.

## 8. Production checklist

- [ ] Multi-stage build; runtime image contains only `.output/`.
- [ ] Base image pinned; runs as a non-root user.
- [ ] `pnpm install --frozen-lockfile` against the committed lockfile.
- [ ] Prisma client generated **inside** the build, for the musl target.
- [ ] `.dockerignore` excludes `.env`, `.git`, `node_modules`, and build artifacts.
- [ ] No secrets in the image, in `ARG`, or in `ENV`. Verified with `docker history`.
- [ ] `NUXT_SESSION_PASSWORD` set to a strong random value at runtime.
- [ ] `DATABASE_URL` injected at runtime; migrations applied once before rollout.
- [ ] `HOST=0.0.0.0`, `PORT=3000`, `NODE_ENV=production`.
- [ ] Health check defined and reporting healthy.
- [ ] Image tagged immutably; rollback image retained.
- [ ] TLS terminated at the proxy; public URL configured.
- [ ] Logs collected from stdout/stderr, not written to a container file.
- [ ] Container restarts verified to preserve no in-container state.

## 9. Common container failures

| Symptom | Likely cause |
| --- | --- |
| Works locally, blank or 500 in container | Env var not passed at runtime, or not declared in `runtimeConfig` |
| Process exits immediately | `HOST` not `0.0.0.0`, or a startup error — check `docker logs` |
| Prisma engine error on Alpine | Client generated for the wrong libc target |
| Cannot connect to the database | Container network isolation, or the DB host is not reachable from the container |
| Build fails on install | Lockfile out of sync, or both `package-lock.json` and `pnpm-lock.yaml` present |
| Secret visible in the image | `.env` copied at build time, or a secret set via `ARG`/`ENV` |
| Mounted volume owned by root | Writes fail under `USER node`; fix ownership |
