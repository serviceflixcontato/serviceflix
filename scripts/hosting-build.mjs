import { readdir, readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Keep the existing asset pointers; package their bytes only for external builds.
const assetOrigin = 'https://serviceflix.lovable.app';

export function isPublicUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isPublishableKey(value) {
  if (typeof value !== 'string' || !value || /\s/.test(value) || value.includes('${')) return false;
  if (value.startsWith('sb_publishable_')) return true;
  if (!value.startsWith('eyJ')) return false;
  try {
    // A legacy JWT key is only public when its role is not privileged.
    return JSON.parse(Buffer.from(value.split('.')[1] ?? '', 'base64url').toString()).role === 'anon';
  } catch {
    return false;
  }
}

const isProjectId = (value) => typeof value === 'string' && /^[a-z0-9]{8,40}$/.test(value);

export function parseEnvFile(text) {
  const values = {};
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
    if (match) values[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return values;
}

// The hosting panel may hold placeholders or nothing: use the repository's public
// values then, so a wrong panel field cannot produce (or block) a deployment.
export function resolveHostingEnv(panelEnv, fileEnv) {
  const pick = (name, valid) => [panelEnv[name], fileEnv[name], fileEnv[name.replace(/^VITE_/, '')]].find(valid);
  const values = {
    VITE_SUPABASE_URL: pick('VITE_SUPABASE_URL', isPublicUrl),
    VITE_SUPABASE_PUBLISHABLE_KEY: pick('VITE_SUPABASE_PUBLISHABLE_KEY', isPublishableKey),
    VITE_SUPABASE_PROJECT_ID: pick('VITE_SUPABASE_PROJECT_ID', isProjectId),
  };
  if (!values.VITE_SUPABASE_URL || !values.VITE_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error('Hostinger: o endereço e a chave pública da conexão Lovable Cloud não foram encontrados no painel nem no arquivo .env do repositório.');
  }
  if (!values.VITE_SUPABASE_PROJECT_ID) delete values.VITE_SUPABASE_PROJECT_ID;
  return values;
}

export function assetOutputPath(url) {
  if (!/^\/__l5e\/assets-v1\/[a-z0-9-]+\/[a-zA-Z0-9_.-]+$/.test(url) || url.split('/').includes('..')) {
    throw new Error('Caminho de imagem inválido na publicação externa.');
  }
  return url.slice(1);
}

// Call at the top of vite.config.ts: the environment is read as soon as the config is
// created, and process.env wins over the .env file.
export function applyHostingEnv(dir = process.cwd()) {
  let fileEnv = {};
  try { fileEnv = parseEnvFile(readFileSync(resolve(dir, '.env'), 'utf8')); } catch { /* no .env in the repository */ }
  for (const [name, value] of Object.entries(resolveHostingEnv(process.env, fileEnv))) {
    if (process.env[name] === value) continue;
    if (process.env[name] !== undefined) console.warn(`[hostinger] ${name} do painel é inválido; usando o valor público do repositório.`);
    process.env[name] = value;
  }
}

export function hostingBuildPlugin() {
  let root;
  return {
    name: 'serviceflix-hosting-assets',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    async generateBundle() {
      if (this.environment.name !== 'client') return;
      const directory = resolve(root, 'src/assets');
      for (const file of await readdir(directory)) {
        if (!file.endsWith('.asset.json')) continue;
        const asset = JSON.parse(await readFile(resolve(directory, file), 'utf8'));
        const fileName = assetOutputPath(asset.url);
        try {
          const response = await fetch(new URL(asset.url, assetOrigin), { signal: AbortSignal.timeout(30000) });
          if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`HTTP ${response.status}`);
          const source = new Uint8Array(await response.arrayBuffer());
          if (!source.byteLength) throw new Error('vazia');
          this.emitFile({ type: 'asset', fileName, source });
        } catch (error) {
          // Not fatal: src/server.ts redirects a missing image to its original address.
          console.warn(`[hostinger] imagem ${file} não incluída (${error instanceof Error ? error.message : error}); será carregada do endereço original.`);
        }
      }
    },
  };
}
