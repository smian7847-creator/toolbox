# ToolBox — Unified Multi-Tool Monorepo

Single-domain platform unifying three tools behind one Nginx reverse proxy:

| Route | App / Service | Source |
| :--- | :--- | :--- |
| `/` | `apps/hub` | Unified Landing Page & Tool Directory |
| `/docs` | `apps/docs` | `varolline-docs` frontend (Next.js 15) |
| `/media` | `apps/media` | `universal-media-downloader` frontend (Next.js 15) |
| `/qr` | `apps/qr` | `qrforge` frontend (Next.js 16) |
| `/api/v1/*`, `/api/docs/*` | `services/docs-api` | Python FastAPI + Celery |
| `/api/*`, `/api/media/*` | `services/media-api` | Node.js Fastify + BullMQ + yt-dlp |

---

## Quick Start (Docker Compose)

1. Copy the environment file and set strong secrets:
   ```bash
   cp .env.example .env
   ```
2. Build and start the entire platform:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://localhost` (or your domain in production):
   - Hub: `http://localhost/`
   - Docs & PDF: `http://localhost/docs`
   - Media Downloader: `http://localhost/media`
   - QR Forge: `http://localhost/qr`

---

## Local Frontend Development (Without Docker)

Install dependencies inside any app and run its dev server:

```bash
cd apps/hub && npm install && npm run dev       # http://localhost:3000
cd apps/docs && npm install && npm run dev -- -p 3001
cd apps/media && npm install && npm run dev -- -p 3002
cd apps/qr && npm install && npm run dev -- -p 3003
```

---

## Single-Domain Production Deployment

1. Point your domain's DNS (`A` record) to your VPS IP.
2. Install Docker & Docker Compose on the VPS, clone this monorepo, configure `.env`, and run `docker compose up -d --build`.
3. Put **Cloudflare** (Full SSL) or **Caddy / Certbot** in front of port `80` for automatic HTTPS.
