import type { Plugin } from 'vite';
export function validateHostingEnv(env: Record<string, string | undefined>): void;
export function assetOutputPath(url: string): string;
export function hostingBuildPlugin(): Plugin;