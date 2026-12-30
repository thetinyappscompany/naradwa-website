import { isPlaceholder } from './placeholders.ts';

export type ClarityWindow = Window & { clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] } };

/** True only for Clarity with a real project ID, on the website's own address (with or without www). */
export function clarityOn(a: { provider: string; clarityId: string }, hostname: string, siteUrl: string): boolean {
  if (a.provider !== 'clarity' || isPlaceholder(a.clarityId) || !/^[a-z0-9]+$/i.test(a.clarityId)) return false;
  return hostname.replace(/^www\./, '') === new URL(siteUrl).hostname;
}
