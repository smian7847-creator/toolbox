# Deploying ToolBox on Render (one server)

The whole site runs as **one Render web service** built from `Dockerfile.render`.
Inside it, supervisord keeps everything running:

| Part | Inside the container |
|---|---|
| nginx (public entry, routes by path) | port `$PORT` (Render sets it) |
| Hub (`/`) | 127.0.0.1:3000 |
| Docs & PDF (`/docs`) | 127.0.0.1:3001 |
| Media Downloader (`/media`) | 127.0.0.1:3002 |
| QR Forge (`/qr`) | 127.0.0.1:3003 |
| Docs API + Celery worker and schedule | 127.0.0.1:8000 |
| Media API | 127.0.0.1:4000 |

Render also gives you, from `render.yaml`:

- **Postgres** (`toolbox-db`): one database. The docs API uses the `public` schema,
  the media API its own `media` schema. Tables are created on start-up.
- **Key Value / Redis** (`toolbox-redis`): job queue for the PDF worker.
- **A 5 GB disk** at `/data`: uploaded ads, PDF jobs and finished downloads.

## Cost (Render prices as of writing; check render.com/pricing)

- Web service, **Standard** plan (2 GB RAM). Smaller plans run out of memory:
  the parts use about 0.7 GB at rest and more while converting files.
- Postgres `basic-256mb`, Key Value `starter`, disk 5 GB.

## First deploy

1. Push this repository to GitHub (already at `smian7847-creator/toolbox`).
2. In Render: **New > Blueprint**, connect the repository and pick `render.yaml`.
3. Render asks for the values marked `sync: false`:
   - `PUBLIC_URL`: the address people will use, with `https://` and no trailing slash.
     Use your own domain, or the `onrender.com` address. Render picks that address when
     the service is created (usually `https://toolbox.onrender.com`, with a suffix if the
     name is taken). It is built into the pages for Google: if you only learn the address
     after the first deploy, set `PUBLIC_URL` then and deploy once more.
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: your login for `/docs/admin`.
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: optional, for "Sign in with Google".
     In Google Cloud add the redirect URI `<PUBLIC_URL>/api/v1/auth/google/callback`.
4. Click **Apply**. The first build takes 20 to 40 minutes (LibreOffice is large);
   later builds reuse the cache.
5. When it is live, open `<PUBLIC_URL>/api/v1/health`. It should say `"status":"ok"`.

## Your own domain

1. In the service's **Settings > Custom Domains**, add the domain and set the DNS
   record Render shows you. Render adds https by itself.
2. Change `PUBLIC_URL` to `https://your-domain` and choose **Manual Deploy >
   Deploy latest commit**, so the pages are rebuilt with the new address.
3. In Google Search Console, add the domain and submit `https://your-domain/sitemap.xml`.

## YouTube cookies (media downloader)

YouTube often blocks server downloads as bots unless the downloader sends the
cookies of a signed-in YouTube account. Give them in one of two ways:

- **Secret File (easiest):** in the service's **Environment** tab, under
  **Secret Files**, add a file named exactly `cookies.txt` and paste the whole
  cookies file (Netscape format, from a browser extension such as
  "Get cookies.txt LOCALLY").
- **Environment variable:** set `COOKIES_B64` to the same file in base64.

Save, then deploy again. At start-up the log says which one is used:
`YouTube cookies: using the secret file cookies.txt`.
Use a spare Google account, not your main one: the cookies give full access to it,
and YouTube may end the session if it sees heavy use. When downloads start failing
with "Sign in to confirm you're not a bot", export fresh cookies and replace the file.

### When YouTube still says "Sign in to confirm you're not a bot"

YouTube blocks many data-centre addresses, Render's included, even with
cookies and PO tokens (the image runs the bgutil PO-token helper for this).
Then YouTube downloads need a **residential proxy**:

- `YOUTUBE_PROXY`: proxy for YouTube links only, e.g.
  `http://user:password@proxy-host:port` or `socks5://user:password@host:port`.
- `PROXY_URL` (optional): proxy for every other site.
- `YT_PLAYER_CLIENTS` (optional): YouTube clients yt-dlp tries, default
  `default,-tv,mweb`.

Add them under **Environment** and save; the service restarts. The proxy's
user name and password are hidden in the logs.

## Logs and restarts

All parts log to the service's **Logs** tab, each line tagged by the program.
If one part crashes, supervisord restarts it on its own.

## Running the image on your own computer

```
docker build -f Dockerfile.render --build-arg PUBLIC_URL=http://localhost:8090 -t toolbox-render .
docker run -p 8090:10000 -e DATABASE_URL=... -e REDIS_URL=... -e SECRET_KEY=... -e JWT_SECRET=... toolbox-render
```

For everyday work on your computer, keep using `docker compose` as before.
