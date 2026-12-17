import { test } from 'vitest';
import assert from 'node:assert/strict';
import { assetOutputPath, validateHostingEnv } from './hosting-build.mjs';

const valid = { VITE_SUPABASE_URL: 'https://connection.example.com', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test-public' };
test('accepts a public connection configuration', () => assert.doesNotThrow(() => validateHostingEnv(valid)));
test('rejects missing or placeholder URLs before producing a broken deployment', () => {
  for (const url of [undefined, '', '${VITE_SUPABASE_URL}', 'http://connection.example.com']) {
    assert.throws(() => validateHostingEnv({ ...valid, VITE_SUPABASE_URL: url }));
  }
});
test('rejects a private key in browser configuration', () => {
  assert.throws(() => validateHostingEnv({ ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_private' }));
});
test('packages asset pointers at their exact requested paths', () => {
  assert.equal(assetOutputPath('/__l5e/assets-v1/abc-123/logo.png'), '__l5e/assets-v1/abc-123/logo.png');
  assert.throws(() => assetOutputPath('/__l5e/assets-v1/abc-123/..'));
  assert.throws(() => assetOutputPath('https://other.example/logo.png'));
});