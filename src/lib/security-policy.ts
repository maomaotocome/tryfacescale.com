const SCRIPT_SOURCES = [
  "'self'",
  "'unsafe-inline'",
  // MediaPipe Tasks Vision compiles its pinned, same-origin WASM runtime in
  // the browser. This is narrower than `unsafe-eval` and does not permit
  // arbitrary JavaScript string evaluation.
  "'wasm-unsafe-eval'",
  'https://www.googletagmanager.com',
  'https://plausible.io',
  'https://accounts.google.com',
  'https://js.stripe.com',
  'https://www.paypal.com',
];

export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src ${SCRIPT_SOURCES.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https:",
  "worker-src 'self' blob:",
  "frame-src 'self' https://accounts.google.com https://js.stripe.com https://hooks.stripe.com https://www.paypal.com",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');
