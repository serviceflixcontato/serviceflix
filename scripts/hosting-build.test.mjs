import { test } from 'vitest';
import assert from 'node:assert/strict';
import { assetOutputPath, parseEnvFile, resolveHostingEnv } from './hosting-build.mjs';

const file = parseEnvFile('VITE_SUPABASE_URL="https://connection.example.com"\nVITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_test-public"\nVITE_SUPABASE_PROJECT_ID="abcdefghij"\n');
test('reads quoted values from the repository .env', () => {
  assert.equal(file.VITE_SUPABASE_URL, 'https://connection.example.com');
});
test('replaces placeholder or missing panel values with the repository values', () => {
  for (const url of [undefined, '', '${VITE_SUPABASE_URL}', 'Mesma URL do projeto', 'http://connection.example.com']) {
    const env = resolveHostingEnv({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: 'Mesma chave pública', VITE_SUPABASE_PROJECT_ID: 'Mesmo ID do projeto' }, file);
    assert.deepEqual(env, { VITE_SUPABASE_URL: 'https://connection.example.com', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test-public', VITE_SUPABASE_PROJECT_ID: 'abcdefghij' });
  }
});
test('keeps valid panel values', () => {
  assert.equal(resolveHostingEnv({ VITE_SUPABASE_URL: 'https://panel.example.com' }, file).VITE_SUPABASE_URL, 'https://panel.example.com');
});
test('never accepts a private key as the browser key', () => {
  assert.equal(resolveHostingEnv({ VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_private' }, file).VITE_SUPABASE_PUBLISHABLE_KEY, 'sb_publishable_test-public');
  assert.throws(() => resolveHostingEnv({ VITE_SUPABASE_URL: 'https://panel.example.com', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_private' }, {}));
});
test('packages asset pointers at their exact requested paths', () => {
  assert.equal(assetOutputPath('/__l5e/assets-v1/abc-123/logo.png'), '__l5e/assets-v1/abc-123/logo.png');
  assert.throws(() => assetOutputPath('/__l5e/assets-v1/abc-123/..'));
  assert.throws(() => assetOutputPath('https://other.example/logo.png'));
});
