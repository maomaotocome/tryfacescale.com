import assert from 'node:assert/strict';
import test from 'node:test';

import { CONTENT_SECURITY_POLICY } from '../security-policy';

test('production CSP permits WebAssembly without enabling JavaScript eval', () => {
  const scriptDirective = CONTENT_SECURITY_POLICY.split('; ')
    .find((directive) => directive.startsWith('script-src '))
    ?.split(' ');

  assert.ok(scriptDirective, 'script-src directive must be present');
  assert.ok(
    scriptDirective.includes("'wasm-unsafe-eval'"),
    'MediaPipe requires WebAssembly compilation permission'
  );
  assert.equal(
    scriptDirective.includes("'unsafe-eval'"),
    false,
    'arbitrary JavaScript string evaluation must remain disabled'
  );
});
