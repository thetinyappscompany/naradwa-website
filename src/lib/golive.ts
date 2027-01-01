// What still stops the site from going live. Printed by `npm run golive` (scripts/golive-check.mjs).
import { findPlaceholders, isPlaceholderNumber } from './placeholders.ts';

interface Settings {
  salesWhatsApp: string;
  analytics: { provider: string; clarityId?: string };
  legalApproved: boolean;
}

/** Every setting still starting "TODO:", a sales number with no digits, no counting tool, legal pages not approved. */
export function goLiveBlanks(settings: Settings): string[] {
  const left = findPlaceholders(settings);
  if (isPlaceholderNumber(settings.salesWhatsApp) && !left.includes('salesWhatsApp')) left.unshift('salesWhatsApp');
  if (settings.analytics.provider === 'none') left.push('analytics: none');
  if (!settings.legalApproved) left.push('legalApproved: false');
  return left;
}
