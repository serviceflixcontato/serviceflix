import type { Plugin } from 'vite';
type Env = Record<string, string | undefined>;
export function isPublicUrl(value: unknown): boolean;
export function isPublishableKey(value: unknown): boolean;
export function parseEnvFile(text: string): Record<string, string>;
export function resolveHostingEnv(panelEnv: Env, fileEnv: Env): Record<string, string>;
export function applyHostingEnv(dir?: string): void;
export function assetOutputPath(url: string): string;
export function hostingBuildPlugin(): Plugin;
