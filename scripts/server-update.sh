#!/usr/bin/env bash
# Runs on the server, sent there by .github/workflows/deploy.yml.
# Brings the site to origin/main and puts the previous version back if the new
# one doesn't answer. The log is public, so print no names, paths or figures.
set -euo pipefail

SITE_URL="${SITE_URL:-https://packrscourier.com.np}"
DEPLOY_PATH="$(printf '%s' "${DEPLOY_PATH:-}" | tr -d '\r' | sed 's/^"//; s/"$//; s/[[:space:]]*$//')"
ORIGIN_URL="${DEPLOY_ORIGIN_URL:-git@github.com:amitmhrzn16-tech/packrs-site-cinematic.git}"
[ -n "$DEPLOY_PATH" ] || { echo "ERROR: DEPLOY_PATH secret is empty."; exit 1; }
cd "$DEPLOY_PATH"
[ -e .git ] || { echo "ERROR: DEPLOY_PATH is not a git clone."; exit 1; }
[ -f .env ] || { echo "ERROR: .env is missing."; exit 1; }
git remote get-url origin >/dev/null 2>&1 || git remote add origin "$ORIGIN_URL"

ME="$(id -un)"
STAMP="$(date +%Y%m%d-%H%M%S)"
KEEP="$HOME/site-backups/update-$STAMP"
PHP=""
for c in "${PHP_BIN:-}" php8.4 php8.3 php; do
  if [ -n "$c" ] && command -v "$c" >/dev/null 2>&1 && "$c" -r 'exit(PHP_VERSION_ID >= 80300 ? 0 : 1);'; then PHP="$c"; break; fi
done
[ -n "$PHP" ] || { echo "ERROR: no PHP 8.3 or newer."; exit 1; }

# ── 1. Can this login do the update at all? Nothing is changed here. ─────────
# A build run by hand as another login leaves files this one can't overwrite.
# It may still swap them for copies of its own where it can write the folder
# they sit in. storage, bootstrap/cache, sqlite and .env stay as they are,
# because the web server uses them.
foreign() {
  if [ -n "$(find .git ! -user "$ME" -print -quit)" ]; then echo ./.git; fi
  find . -mindepth 1 \( -path ./.git -o -path ./storage -o -path ./bootstrap/cache \
    -o -path ./.env -o -path './database/*.sqlite*' -o -name '*.theirs-*' \) -prune \
    -o \( -path ./bootstrap -o -path ./database \) \
    -o ! -user "$ME" -print -prune
}
LIST="$(mktemp)"
foreign > "$LIST"
STUCK=0
if [ -s "$LIST" ]; then
  echo "==> Left by another login, by folder:"
  cut -d/ -f2 "$LIST" | sort | uniq -c
  while IFS= read -r p; do
    top="$(printf '%s' "$p" | cut -d/ -f2)"
    if [ ! -w "$(dirname "$p")" ]; then echo "Not allowed to write around: $top"; STUCK=1; fi
    if [ "$p" != ./node_modules ] && [ -n "$(find "$p" ! -type l ! -readable -print -quit 2>/dev/null)" ]; then
      echo "Not allowed to read all of: $top"; STUCK=1
    fi
  done < "$LIST"
fi
if [ "$STUCK" = 1 ]; then
  echo "ERROR: stopped before changing anything. The server's admin has to give these files back to the deploy login."
  exit 1
fi

# ── 2. Does the site answer now, as seen from here? ──────────────────────────
HOST="$(printf '%s' "$SITE_URL" | sed -E 's#^https?://##; s#[:/].*##')"
CURL=(curl -sS --max-time 25)
get() { "${CURL[@]}" -o "$2" -w '%{http_code}' "$SITE_URL$1" 2>/dev/null || true; }
BODY="$(mktemp)"
if [ "$(get / "$BODY")" != 200 ]; then
  CURL+=(--resolve "$HOST:443:127.0.0.1")
  [ "$(get / "$BODY")" = 200 ] || { echo "ERROR: the site can't be checked from the server. Nothing was changed."; exit 1; }
fi
old_answers() { [ "$(get / "$BODY")" = 200 ]; }
# PHP can take a few seconds to notice that files were swapped.
settle() { for i in 1 2 3 4 5 6; do if "$@"; then return 0; fi; sleep 3; done; return 1; }
healthy() {
  [ "$(get / "$BODY")" = 200 ] && grep -q '<h1' "$BODY" && grep -q 'rel="canonical"' "$BODY" || { echo "Check failed: home page"; return 1; }
  css="$(grep -oE '/build/assets/site-[A-Za-z0-9_-]+\.css' "$BODY" | head -n 1)"
  js="$(grep -oE '/build/assets/site-[A-Za-z0-9_-]+\.js' "$BODY" | head -n 1)"
  [ -n "$css" ] && [ "$(get "$css" "$BODY")" = 200 ] || { echo "Check failed: page design"; return 1; }
  [ -n "$js" ] && [ "$(get "$js" "$BODY")" = 200 ] || { echo "Check failed: page script"; return 1; }
  [ "$(get /scenes/home-1.bin "$BODY")" = 200 ] || { echo "Check failed: front page animation"; return 1; }
  [ "$(get /book "$BODY")" = 200 ] && grep -q 'id="book"' "$BODY" || { echo "Check failed: pickup form"; return 1; }
  [ "$(get /sitemap.xml "$BODY")" = 200 ] && grep -q '<urlset' "$BODY" || { echo "Check failed: sitemap"; return 1; }
  [ "$(get /admin/login "$BODY")" = 200 ] && grep -q 'id="root"' "$BODY" || { echo "Check failed: admin sign-in page"; return 1; }
  [ "$(get /api/v1/content/home "$BODY")" = 200 ] || { echo "Check failed: database pages"; return 1; }
}

# ── 3. Copy what can't be rebuilt, and read the copy back. ───────────────────
mkdir -p "$KEEP"; chmod 700 "$HOME/site-backups" "$KEEP"
need=$(( $(du -sk --exclude=node_modules --exclude='*.theirs-*' . 2>/dev/null | cut -f1) * 2 + 500000 ))
free=$(df -Pk "$KEEP" | awk 'NR==2{print $4}')
[ "$free" -gt "$need" ] || { echo "ERROR: not enough free disk space for a safe copy. Nothing was changed."; exit 1; }

cat > "$KEEP/db.php" <<'PHP'
<?php // db.php copy <file> | check <file> | pickups
require getcwd().'/vendor/autoload.php';
$app = require getcwd().'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;
[, $do, $file] = $argv + [2 => null];
if ($do === 'pickups') { echo DB::table('bookings')->count(); exit; }
$skip = ['sessions', 'cache', 'cache_locks', 'jobs', 'job_batches'];
if ($do === 'copy') {
    $out = gzopen($file, 'wb9');
    foreach (Illuminate\Support\Facades\Schema::getTableListing(Illuminate\Support\Facades\Schema::getCurrentSchemaListing(), false) as $t) {
        if (in_array($t, $skip, true) || str_starts_with($t, 'sqlite_')) continue;
        foreach (DB::table($t)->cursor() as $row) {
            gzwrite($out, json_encode([$t, $row], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)."\n");
        }
    }
    gzclose($out);
    exit;
}
$n = 0; $in = gzopen($file, 'rb');
while (($l = gzgets($in)) !== false) { $n += json_decode($l, true, flags: JSON_THROW_ON_ERROR)[0] === 'bookings' ? 1 : 0; }
echo $n;
PHP
db() { "$PHP" "$KEEP/db.php" "$@"; }
BEFORE="$(db pickups)"
db copy "$KEEP/database.jsonl.gz"
[ "$(db check "$KEEP/database.jsonl.gz")" -ge "$BEFORE" ] || { echo "ERROR: the database copy is incomplete. Nothing was changed."; exit 1; }
cp .env "$KEEP/env"; cmp -s .env "$KEEP/env" || { echo "ERROR: the settings copy is wrong. Nothing was changed."; exit 1; }
if [ -d storage/app ] && [ -n "$(find storage/app ! -readable -print -quit 2>/dev/null)" ]; then
  echo "ERROR: some stored files can't be read. Nothing was changed."; exit 1
fi
tar czf "$KEEP/storage.tgz" --ignore-failed-read --exclude=storage/framework --exclude=storage/logs storage 2>/dev/null
tar tzf "$KEEP/storage.tgz" >/dev/null
for d in public/build vendor; do if [ -d "$d" ]; then mkdir -p "$KEEP/$d"; cp -a "$d/." "$KEEP/$d/"; fi; done
echo "==> Copied and read back: database, settings, stored files, current build"

# ── 4. Swap files left by another login for copies of our own. ───────────────
if [ -s "$LIST" ]; then
  while IFS= read -r p; do
    if [ "$p" != ./node_modules ]; then cp -a "$p" "$p.theirs-new"; fi
  done < "$LIST"
  while IFS= read -r p; do
    if [ -d "$p" ] && [ ! -L "$p" ]; then
      mv -T "$p" "$p.theirs-$STAMP"
      if [ -e "$p.theirs-new" ]; then mv -T "$p.theirs-new" "$p"; fi
    else
      mv -fT "$p.theirs-new" "$p"
    fi
  done < "$LIST"
  echo "==> Swapped for our own copies"
fi
rm -f "$LIST"
mkdir -p .git/info
for x in '*.theirs-*' '/public/build.next'; do grep -qxF "$x" .git/info/exclude 2>/dev/null || echo "$x" >> .git/info/exclude; done

# ── 5. Update, and go back if anything fails. ────────────────────────────────
OLD="$(git rev-parse HEAD)"
git tag -f "server-before-$STAMP" >/dev/null
git diff --name-only --diff-filter=D HEAD > "$KEEP/deleted-by-hand"
{ git diff --name-only --diff-filter=d HEAD; git ls-files --others --exclude-standard; } > "$KEEP/changed-by-hand"
echo "==> Files changed by hand on the server: $(wc -l < "$KEEP/changed-by-hand")"
tar czf "$KEEP/changed-by-hand.tgz" -T "$KEEP/changed-by-hand"

NEXT="$KEEP/next"
go_back() {
  trap - EXIT
  trap '' PIPE HUP # the way back finishes even when nobody listens any more
  set +e
  echo "==> Putting the previous version back"
  rm -rf public/build.next; git worktree remove --force "$NEXT" 2>/dev/null
  git reset -q --hard "$OLD"
  tar xzf "$KEEP/changed-by-hand.tgz"
  while IFS= read -r f; do rm -f -- "$f"; done < "$KEEP/deleted-by-hand"
  for d in public/build vendor; do
    if [ -d "$KEEP/$d" ]; then
      rm -rf "$d.back" && cp -a "$KEEP/$d" "$d.back" && { [ ! -e "$d" ] || mv -T "$d" "$KEEP/failed-$(basename "$d")"; } && mv -T "$d.back" "$d"
    fi
  done
  "$PHP" artisan optimize:clear >/dev/null 2>&1
  if settle old_answers; then echo "The previous version answers again."; else echo "ERROR: the site doesn't answer. The copies are in the deploy login's site-backups folder."; fi
  exit 1
}
trap go_back EXIT

git fetch -q origin main

# The new pages need the new scripts from the first second, so these are built beside the
# site and swapped in with the code. Files of the old build stay for people who are reading now.
git worktree prune
git worktree add -q --detach "$NEXT" origin/main
ln -s "$PWD/.env" "$NEXT/.env" # the admin pages take their address from it
(cd "$NEXT" && npm ci && npm run build)
[ -s "$NEXT/public/build/manifest.json" ] || { echo "ERROR: the new build is empty."; false; }
if [ -d public/build/assets ]; then find public/build/assets -type f -mtime -30 -exec cp -an -t "$NEXT/public/build/assets" {} +; fi
rm -rf public/build.next && cp -a "$NEXT/public/build" public/build.next
git worktree remove --force "$NEXT"

git reset -q --hard origin/main
if [ -e public/build ]; then mv -T public/build "$KEEP/build-before"; fi
mv -T public/build.next public/build
SKIP_BUILD=1 bash scripts/deploy.sh
settle healthy
AFTER="$(db pickups)"
[ "$AFTER" -ge "$BEFORE" ] || { echo "Check failed: pickup requests are missing"; false; }
trap - EXIT
echo "==> Live at $(git rev-parse --short HEAD). Pages answer, and every pickup request is still there."

# Keep the five newest copies made by this script.
find "$HOME/site-backups" -mindepth 1 -maxdepth 1 -type d -name 'update-*' | sort | head -n -5 | while IFS= read -r d; do rm -rf -- "$d"; done
