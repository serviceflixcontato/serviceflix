import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';

// Keep the existing asset pointers; package their bytes only for external builds.
const assetOrigin = 'https://serviceflix.lovable.app';

export function validateHostingEnv(env) {
  let url;
  try { url = new URL(env.VITE_SUPABASE_URL); } catch {
    throw new Error('Hostinger: configure VITE_SUPABASE_URL com o endereço HTTPS da conexão Lovable Cloud antes de compilar.');
  }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Hostinger: VITE_SUPABASE_URL deve ser um endereço HTTPS válido.');
  }
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!key || key.includes('${') || /\s/.test(key) || (!key.startsWith('sb_publishable_') && !key.startsWith('eyJ'))) {
    throw new Error('Hostinger: configure VITE_SUPABASE_PUBLISHABLE_KEY com a chave pública da conexão antes de compilar. Nunca use uma chave privada neste campo.');
  }
}

export function assetOutputPath(url) {
  if (!/^\/__l5e\/assets-v1\/[a-z0-9-]+\/[a-zA-Z0-9_.-]+$/.test(url) || url.split('/').includes('..')) {
    throw new Error('Caminho de imagem inválido na publicação externa.');
  }
  return url.slice(1);
}

export function hostingBuildPlugin() {
  let root;
  return {
    name: 'serviceflix-hosting-assets',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      validateHostingEnv({ ...loadEnv(config.mode, config.envDir, 'VITE_'), ...process.env });
    },
    async generateBundle() {
      if (this.environment.name !== 'client') return;
      const directory = resolve(root, 'src/assets');
      for (const file of await readdir(directory)) {
        if (!file.endsWith('.asset.json')) continue;
        const asset = JSON.parse(await readFile(resolve(directory, file), 'utf8'));
        const fileName = assetOutputPath(asset.url);
        const response = await fetch(new URL(asset.url, assetOrigin), { signal: AbortSignal.timeout(30000) });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
          throw new Error(`Não foi possível incluir a imagem ${file} na publicação. Tente compilar novamente.`);
        }
        const source = new Uint8Array(await response.arrayBuffer());
        if (!source.byteLength) throw new Error(`Imagem vazia: ${file}`);
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}