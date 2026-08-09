import handler from '@tanstack/react-start/server-entry';

import { getCookieFromHeader } from './lib/cookie';
import { CONTENT_SECURITY_POLICY } from './lib/security-policy';
import { paraglideMiddleware } from './paraglide/server.js';

// On Cloudflare Workers, stash the binding env (D1, ASSETS, …) on globalThis
// so synchronous code paths (e.g. the db() singleton with DATABASE_PROVIDER=d1)
// can reach bindings without threading the request context through every call.
// The specifier is kept non-literal so bundlers leave the import to runtime;
// outside workerd the import rejects and we just move on.
const CF_WORKERS_MODULE = 'cloudflare:workers';
let cfEnvPromise: Promise<void> | null = null;

const CANONICAL_ORIGIN = 'https://tryfacescale.com';
const LEGACY_HOSTS = new Set([
  'www.tryfacescale.com',
  'tryfacescale-com.workers.dev',
]);
const PRIVATE_PATH_PREFIXES = [
  '/admin',
  '/settings',
  '/api',
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
  '/redeem-invite',
  '/verify-email',
  '/auth-callback',
];

function normalizedPathname(url: URL) {
  return url.pathname.replace(/^\/(?:en|zh)(?=\/|$)/, '') || '/';
}

function applySecurityHeaders(response: Response, url: URL) {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(self)'
  );
  response.headers.set(
    'Cross-Origin-Opener-Policy',
    'same-origin-allow-popups'
  );
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');

  if (import.meta.env.PROD) {
    response.headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  }
  if (url.protocol === 'https:') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    );
  }

  if (url.pathname.startsWith('/models/mediapipe/')) {
    response.headers.set(
      'Cache-Control',
      'public, max-age=31536000, immutable'
    );
  }

  const pathname = normalizedPathname(url);
  if (
    PRIVATE_PATH_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Cache-Control', 'private, no-store');
  }
}

function ensureCloudflareEnv(): Promise<void> {
  if (!cfEnvPromise) {
    cfEnvPromise = import(/* @vite-ignore */ CF_WORKERS_MODULE)
      .then((mod) => {
        (globalThis as any).__CF_ENV__ = mod.env;
      })
      .catch(() => {
        // Not running on Cloudflare Workers — nothing to stash.
      });
  }
  return cfEnvPromise;
}

// Custom server entry — wraps every request in Paraglide's middleware so
// getLocale() resolves per-request (AsyncLocalStorage) during SSR.
export default {
  async fetch(req: Request): Promise<Response> {
    await ensureCloudflareEnv();
    const requestUrl = new URL(req.url);
    if (import.meta.env.PROD && LEGACY_HOSTS.has(requestUrl.hostname)) {
      const destination = new URL(
        `${requestUrl.pathname}${requestUrl.search}`,
        CANONICAL_ORIGIN
      );
      return Response.redirect(destination, 308);
    }

    const originalResponse = await paraglideMiddleware(req, () =>
      handler.fetch(req)
    );
    const response = new Response(originalResponse.body, originalResponse);
    applySecurityHeaders(response, requestUrl);

    const utmSource = requestUrl.searchParams.get('utm_source');
    const existing = getCookieFromHeader(
      req.headers.get('cookie'),
      'utm_source'
    );
    if (utmSource && !existing) {
      const sanitized = utmSource.replace(/[^\w.\-]/g, '').slice(0, 100);
      if (sanitized) {
        response.headers.append(
          'Set-Cookie',
          `utm_source=${sanitized}; Max-Age=2592000; Path=/; SameSite=Lax`
        );
      }
    }
    return response;
  },
};
