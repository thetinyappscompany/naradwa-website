const PREFIX = 'TODO:';

export function isPlaceholder(v: string): boolean {
  return v.startsWith(PREFIX);
}

/** Dotted paths of every string beginning "TODO:" inside value. */
export function findPlaceholders(value: unknown, path = ''): string[] {
  if (typeof value === 'string') return isPlaceholder(value) ? [path] : [];
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => findPlaceholders(v, path ? `${path}.${k}` : k));
  }
  return [];
}

/** The value itself, or a bracketed note when it is still a placeholder. */
export function shown(v: string, what: string): string {
  return isPlaceholder(v) ? `[${what} to be added]` : v;
}

/** A phone number with no digits at all (unset, TODO:, or junk) is still a placeholder. */
export function isPlaceholderNumber(v: string): boolean {
  return isPlaceholder(v) || !/\d/.test(v);
}
