// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

// Retained public hashed stylesheets. Next's hashed CSS filenames are unique
// per build, so when a deploy's HTML reaches a visitor before that deploy's
// assets have propagated to the visitor's colo, the stylesheet request 404s
// and the page renders unstyled (the assets layer answers the miss, there is
// no fallback route). The isolate's Cache API keeps each public hashed CSS a
// colo has served: a production GET miss for exactly such a path restores
// that exact cached copy. Previews never restore (their assets churn between
// checks), a cache gap never blocks delivery, and caching a 200 is deferred
// with the Worker execution context so the response itself is never held.
async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      !/^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && /^text\/css\b/i.test(old.headers.get("Content-Type"))) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && /^text\/css\b/i.test(response.headers.get("Content-Type")) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control"))) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
}

// Simple per-visitor rate limit for POST /api/_site/contact. Kept in the
// isolate's memory: it resets on redeploy and is not shared across
// colos, which is fine for an abuse brake, not for accounting.
/** Task events (page views, task_start/complete/error steps) into D1 shipsite_events. */
const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;
// Never accepted: buying steps belong to the payment platform's own record, not the site's.
const RESERVED_EVENTS = /^(checkout_|purchase$|refund$)/;
const eventRate = new Map();
const EVENT_WINDOW_MS = 10 * 60 * 1000;
const EVENT_LIMIT = 600;

function eventAllowed(key) {
  const now = Date.now();
  let entry = eventRate.get(key);
  if (!entry || now - entry.start > EVENT_WINDOW_MS) {
    entry = { start: now, count: 0 };
    eventRate.set(key, entry);
  }
  entry.count += 1;
  if (eventRate.size > 10000) eventRate.clear();
  return entry.count <= EVENT_LIMIT;
}

const eventHex = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");

/** Props stay a few short scalar values; anything a visitor could have typed never lands in the record. */
function eventProps(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  // The owning project is decided server-side only (SHIPSITE_PROJECT_ID); a
  // request never names or renames it, in the column or as a prop.
  const denied = new Set(["shipsite_project_id", "project", "project_id"]);
  for (const [key, value] of Object.entries(raw).slice(0, 12)) {
    if (denied.has(key)) continue;
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(key)) continue;
    if (typeof value === "number" && Number.isFinite(value)) out[key] = Math.round(value * 1000) / 1000;
    else if (typeof value === "boolean") out[key] = value;
    else if (typeof value === "string" && value.length <= 100) out[key] = value;
  }
  return out;
}

// The table's shape (migrations/0002_events.sql, 0003_events_sid.sql) is made
// sure of lazily, once per isolate: a fresh database the deploy or the local
// checker starts with (no migrations applied) still records its first event
// instead of failing it. Idempotent, so the migrations stay harmless.
let eventsSchemaReady = null;
function ensureEventsSchema(db) {
  if (!eventsSchemaReady) {
    eventsSchemaReady = db.batch([
      db.prepare("CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT, path TEXT, props TEXT, occurred_at TEXT, sid TEXT NOT NULL DEFAULT '', shipsite_project_id TEXT)"),
      db.prepare("CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at)"),
    ]).then(async () => {
      // An events table an earlier generation created without the project
      // column (rows already in it keep NULL: their origin is never
      // re-attributed) gets it here too; a fresh table already has it.
      try {
        await db.prepare("ALTER TABLE shipsite_events ADD COLUMN shipsite_project_id TEXT").run();
      } catch { /* column already there */ }
      return true;
    }).catch((error) => { eventsSchemaReady = null; throw error; });
  }
  return eventsSchemaReady;
}

async function handleEvent(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ ok: false, error: "db_unavailable" }, 503);
  await ensureEventsSchema(env.DB);
  // QA's visits carry their own id; rate limiting must not hold a probe back.
  const visitor = request.headers.get("x-shipsite-qa-visit") || request.headers.get("CF-Connecting-IP") || "unknown";
  if (!eventAllowed(visitor)) return json({ ok: false, error: "too_many_requests" }, 429);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const name = typeof body?.name === "string" ? body.name : "";
  if (!EVENT_NAME.test(name)) return json({ ok: false, error: "invalid_name" }, 400);
  if (RESERVED_EVENTS.test(name)) return json({ ok: false, error: "reserved_name" }, 400);
  const path = typeof body?.path === "string" && body.path.startsWith("/") && body.path.length <= 200 ? body.path : "/";
  const props = eventProps(body?.props);
  const sid = typeof body?.sid === "string" && /^[0-9a-f]{16}$/.test(body.sid) ? body.sid : "";
  await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid, shipsite_project_id) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(`evt_${eventHex()}`, name, path, JSON.stringify(props), new Date().toISOString(), sid, env.SHIPSITE_PROJECT_ID ?? null)
    .run();
  // Housekeeping now and then: the record keeps 90 days.
  if (Math.random() < 0.02) {
    try {
      await env.DB.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?")
        .bind(new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString())
        .run();
    } catch {
      // housekeeping is best-effort
    }
  }
  return json({ ok: true });
}

const contactRate = new Map();
function contactAllowed(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  let entry = contactRate.get(ip);
  if (!entry || now - entry.start > windowMs) { entry = { start: now, count: 0 }; contactRate.set(ip, entry); }
  entry.count += 1;
  if (contactRate.size > 5000) contactRate.clear();
  return entry.count <= 5;
}

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

// The contact form's endpoint. Stores the message in D1 and answers a
// short JSON the page's status line reads; nothing is ever rendered raw.
export async function handleContact(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ ok: false, error: "db_unavailable" }, 503);
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!contactAllowed(ip)) return json({ ok: false, error: "too_many_requests" }, 429);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  const email = String(body?.email ?? "").trim();
  const message = String(body?.message ?? "").trim();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "invalid_email" }, 400);
  if (!message || message.length > 5000) return json({ ok: false, error: "invalid_message" }, 400);
  const payload = JSON.stringify({ email, message, userAgent: (request.headers.get("User-Agent") ?? "").slice(0, 300) });
  await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), new URL(request.url).pathname, payload, new Date().toISOString())
    .run();
  return json({ ok: true });
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/api/_site/contact") {
      try {
        return await handleContact(request, env);
      } catch (error) {
        console.warn(`contact-store-failed: ${error?.message ?? error}`);
        return json({ ok: false, error: "store_failed" }, 500);
      }
    }
    if (new URL(request.url).pathname === "/api/_site/events") {
      try {
        return await handleEvent(request, env);
      } catch (error) {
        console.warn(`event-store-failed: ${error?.message ?? error}`);
        return json({ ok: false, error: "store_failed" }, 500);
      }
    }
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    const noindexHeaders = preview ? { "X-Robots-Tag": "noindex, nofollow" } : {};
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600", ...noindexHeaders } });
    let response = await env.ASSETS.fetch(request);
    // Public hashed CSS: a production 200 of a hashed .css is kept in the edge
    // cache, and a production miss for exactly that path is restored from it
    // (a deploy that loses its static CSS would otherwise 404 its stylesheet).
    // Awaited before the response headers below are applied, so the restored
    // copy leaves with the same security headers as the asset layer's answer.
    response = await retainedStyle(request, response, env, ctx);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(new URL(request.url).pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    if (preview) headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    return new Response(response.body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
};
