#!/bin/sh
# Start-up for the single-container Render deploy: turns Render's settings into
# what each part expects, prepares the data folders, then hands over to supervisord.
set -eu

: "${DATABASE_URL:?DATABASE_URL is not set. Link the Render Postgres database (see render.yaml).}"
: "${REDIS_URL:?REDIS_URL is not set. Link the Render Key Value instance (see render.yaml).}"
: "${SECRET_KEY:?SECRET_KEY is not set.}"
: "${JWT_SECRET:?JWT_SECRET is not set.}"

# Public address: the one you set, otherwise the onrender.com address Render gives the service.
# Cleaned up the same way as in Dockerfile.render: no spaces, quotes or trailing
# slash, and https:// added when it was left out.
PUBLIC_URL="$(printf %s "${PUBLIC_URL:-}" | tr -d "[:space:]\"'")"
PUBLIC_URL="${PUBLIC_URL:-${RENDER_EXTERNAL_URL:-http://localhost:${PORT}}}"
PUBLIC_URL="${PUBLIC_URL%/}"
case "$PUBLIC_URL" in http://*|https://*) ;; *) PUBLIC_URL="https://$PUBLIC_URL" ;; esac
export PUBLIC_URL
export BACKEND_URL="$PUBLIC_URL"
export FRONTEND_URL="$PUBLIC_URL/docs"
export ALLOWED_ORIGINS="${ALLOWED_ORIGINS:-$PUBLIC_URL}"

# One Postgres database for both APIs: the docs API uses the default "public"
# schema and the media API keeps its tables in a "media" schema.
case "$DATABASE_URL" in
  *\?*) MEDIA_DATABASE_URL="${DATABASE_URL}&schema=media" ;;
  *)    MEDIA_DATABASE_URL="${DATABASE_URL}?schema=media" ;;
esac
export MEDIA_DATABASE_URL

# One Redis: database 0 (and 1 for job results) for the docs API, 2 for the media API.
REDIS_BASE="$(printf '%s' "$REDIS_URL" | sed -E 's#/[0-9]+/?$##; s#/$##')"
export DOCS_REDIS_URL="$REDIS_BASE/0"
export MEDIA_REDIS_URL="$REDIS_BASE/2"

export PLATFORM_EVENTS_TOKEN="${PLATFORM_EVENTS_TOKEN:-}"
export DOCS_CELERY_CONCURRENCY="${DOCS_CELERY_CONCURRENCY:-2}"

# Uploaded ad pictures, PDF jobs and finished downloads. On Render, DATA_DIR is a
# persistent disk, so ads survive a redeploy.
DATA_DIR="${DATA_DIR:-/data}"
export DATA_DIR
mkdir -p "$DATA_DIR/docs-uploads" "$DATA_DIR/media-downloads"
chown -R app:app "$DATA_DIR"

# YouTube cookies for the media downloader, so YouTube does not block it as a bot.
# Either upload a Render Secret File named cookies.txt, or set COOKIES_B64 to the
# file in base64. Secret files belong to root, and the media API runs as "app",
# so the file is handed over as COOKIES_B64, which the API reads first.
if [ -z "${COOKIES_B64:-}" ] && [ -r /etc/secrets/cookies.txt ]; then
  COOKIES_B64="$(base64 -w0 /etc/secrets/cookies.txt)"
  export COOKIES_B64
  echo "YouTube cookies: using the secret file cookies.txt"
elif [ -n "${COOKIES_B64:-}" ]; then
  echo "YouTube cookies: using COOKIES_B64"
else
  echo "YouTube cookies: none set (YouTube may ask downloads to sign in)"
fi

# Fill in the port nginx listens on, leaving nginx's own $variables alone.
envsubst '${PORT}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf
mkdir -p /tmp/nginx
chown app:app /tmp/nginx

# The programs log to /dev/stdout, the container's log pipe, which belongs to
# root; let the app user write to it too.
chmod a+w /proc/self/fd/1 /proc/self/fd/2 2>/dev/null || true

# Run supervisord, and so every program, as "app". Render does not let root
# signal another user's processes, so a root supervisord could not stop them.
exec setpriv --reuid=app --regid=app --init-groups \
  env HOME=/home/app supervisord -c /etc/supervisor/supervisord.conf
